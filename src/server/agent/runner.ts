// =============================================================================
// lib/agent/runner.ts
// Orchestrates a full agent run: browser session → LangGraph → DB persistence
// → teardown. Callers fire-and-forget via jobQueue; the run is resumable after
// a human approval by re-invoking the graph with resumeApproval.
// =============================================================================

import { createAdminClient } from "@/server/supabase/admin";
import { browserManager } from "@/server/browser/manager";
import { findUserById } from "@/server/auth/users";
import { rememberPrivateTerms } from "@/server/security/redact";
import { createGraph } from "./graph";
import { AgentCancelledError, type AgentState } from "./state";
import { emitEvent } from "./events";
import { after } from "next/server";
import { jobQueue } from "@/server/queue/runner";
import { validateTargetUrl } from "@/server/security/ssrf";
import type { Json } from "@/types/database";

export interface StartRunInput {
  sessionId: string;
  taskId?: string;
  userId: string;
  goal: string;
  targetUrl: string;
  initialDecision?: string;
}

export interface ResumeRunInput {
  sessionId: string;
  userId: string;
  decision: "approved" | "rejected";
}

const PROOFS_DIR = process.env.PROOFS_DIR ?? `${process.cwd()}/.proofs`;

function initialState(input: StartRunInput): AgentState {
  return {
    sessionId: input.sessionId,
    taskId: input.taskId,
    userId: input.userId,
    goal: input.goal,
    targetUrl: input.targetUrl,
    currentStage: "perception",
    status: "running",
    actionCount: 0,
    lastUrl: undefined,
    lastDetection: undefined,
    lastDecision: undefined,
    lastAction: undefined,
    pendingFinalAction: undefined,
    approvalId: undefined,
    errorMessage: undefined,
    evidence: undefined,
    resumeApproval: undefined,
    lastClick: undefined,
  };
}

/**
 * Mirror a run's terminal (or paused) state onto the cancellation task the API
 * route created for it. Without this the task row stays "running" forever
 * (G8), and the Tasks page never reflects what actually happened.
 */
async function persistTaskOutcome(state: AgentState): Promise<void> {
  if (!state.taskId) return;
  const tasks = createAdminClient().from("cancellation_tasks");
  const now = new Date().toISOString();
  // Keep failure reasons bounded — error messages can embed page dumps.
  const reason = (state.errorMessage ?? "").slice(0, 500) || null;
  const link = { agent_session_id: state.sessionId };

  // A human declining the final step ended the run; the task did not "fail".
  // Only the agent giving up is a failure.
  const userDeclined = state.status === "failed" && state.resumeApproval === "rejected";

  switch (userDeclined ? "cancelled" : state.status) {
    case "completed":
      await tasks
        .update({ ...link, status: "completed", completed_at: now, failure_reason: null })
        .eq("id", state.taskId);
      break;
    case "failed":
      await tasks
        .update({ ...link, status: "failed", completed_at: now, failure_reason: reason })
        .eq("id", state.taskId);
      break;
    case "cancelled":
      // /stop already wrote cancelled; this keeps it consistent if it didn't.
      await tasks
        .update({ ...link, status: "cancelled", completed_at: now, failure_reason: null })
        .eq("id", state.taskId);
      break;
    case "approval_required":
      await tasks
        .update({ ...link, status: "approval_required", approval_requested_at: now })
        .eq("id", state.taskId);
      break;
    default:
      // "running" — nothing to change.
      break;
  }

  await syncSubscriptionOutcome(state);
}

/**
 * Keep the subscription account in step with its cancellation run: completed →
 * cancelled, failed/stopped → active again (the user still has the account).
 */
async function syncSubscriptionOutcome(state: AgentState): Promise<void> {
  if (state.status === "running" || state.status === "approval_required") return;

  const admin = createAdminClient();
  const { data: task } = await admin
    .from("cancellation_tasks")
    .select("subscription_id")
    .eq("id", state.taskId!)
    .maybeSingle();
  const subscriptionId = task?.subscription_id;
  if (!subscriptionId) return;

  const userDeclined = state.status === "failed" && state.resumeApproval === "rejected";
  const nextStatus =
    state.status === "completed" && !userDeclined ? "cancelled" : "active";

  await admin
    .from("subscriptions")
    .update({ status: nextStatus, last_checked_at: new Date().toISOString() })
    .eq("id", subscriptionId)
    .eq("user_id", state.userId);
}

/**
 * The graph uses "approval_gate" as an internal stage, but the database enum
 * (agent_stage) does not. Writing it raw made the whole session update fail —
 * silently, because the Supabase client returns errors instead of throwing —
 * so the session stayed "running" and the approve endpoint refused to resume.
 */
function persistedStage(stage: string | undefined): "perception" | "detection" | "planning" | "action" | "verification" | null {
  if (stage === "approval_gate") return "planning";
  if (
    stage === "perception" ||
    stage === "detection" ||
    stage === "planning" ||
    stage === "action" ||
    stage === "verification"
  ) {
    return stage;
  }
  return null;
}

async function persistFinalState(sessionId: string, state: AgentState): Promise<void> {
  const { error } = await createAdminClient()
    .from("agent_sessions")
    .update({
      status: state.status,
      current_stage: persistedStage(state.currentStage),
      error_message: state.errorMessage ?? null,
      state: state as unknown as Json,
      completed_at:
        state.status === "completed" || state.status === "failed" || state.status === "cancelled"
          ? new Date().toISOString()
          : null,
    })
    .eq("id", sessionId);

  // A failed write used to be invisible: the run paused, but the session kept
  // its old status, so approval could never resume it.
  if (error) {
    throw new Error(`Could not persist session ${sessionId}: ${error.message}`);
  }

  await persistTaskOutcome(state);
}

const inFlightSessions = new Set<string>();

/**
 * Runs the graph to completion (or to an approval pause). Safe to call
 * fire-and-forget; a per-session lock prevents concurrent double-runs.
 */
export async function runToCompletion(input: StartRunInput | ResumeRunInput): Promise<void> {
  if (inFlightSessions.has(input.sessionId)) {
    console.warn(`[runner] session ${input.sessionId} is already running — skipping duplicate invocation`);
    return;
  }
  inFlightSessions.add(input.sessionId);

  const supabase = createAdminClient();
  const graph = createGraph();

  // Reconcile current persisted state for resumes.
  const { data: session } = await supabase
    .from("agent_sessions")
    .select("state, status")
    .eq("id", input.sessionId)
    .maybeSingle();

  let state: AgentState;
  if ("decision" in input) {
    const prev = (session?.state ?? {}) as Partial<AgentState>;
    state = {
      ...(initialState({
        sessionId: input.sessionId,
        userId: input.userId,
        goal: prev.goal ?? "cancel_subscription",
        targetUrl: prev.targetUrl ?? "",
      })),
      ...prev,
      status: "running",
      resumeApproval: input.decision,
    };
  } else {
    state = initialState(input);
  }

  // Browser session: reuse if alive (approval resume), else (re)create.
  let browser = browserManager.getSession(input.sessionId);
  if (!browser) {
    const target = state.lastUrl && state.lastUrl !== "about:blank" ? state.lastUrl : state.targetUrl;
    browser = await browserManager.createSession(input.sessionId, target);
    const owner = await findUserById(input.userId);
    rememberPrivateTerms(browser.page, [owner?.name, owner?.email]);
    await emitEvent(supabase, input.sessionId, {
      userId: input.userId,
      agent: "perception",
      eventType: "session_started",
      message:
        browser.via === "tinyfish"
          ? "Running on a TinyFish cloud browser"
          : "Running on the local browser",
      status: "running",
    });
    try {
      await browser.page.goto(target, { waitUntil: "domcontentloaded", timeout: 20000 });
    } catch {
      // Fallback if domcontentloaded times out on heavy SPAs
      try {
        await browser.page.goto(target, { waitUntil: "load", timeout: 10000 });
      } catch {
        // Continue to let perceive read whatever DOM was loaded
      }
    }
  }

  const ctx = {
    sessionId: input.sessionId,
    userId: input.userId,
    taskId: state.taskId,
    browser,
    supabase,
    proofsDir: PROOFS_DIR,
  };

  let finalState: AgentState | null = null;
  try {
    finalState = await graph.invoke(state, { configurable: ctx });
    await persistFinalState(input.sessionId, finalState);
  } catch (err) {
    // A human stop (cooperative cancel, or a mid-action browser teardown that
    // surfaces as a generic error) must not be mislabeled as a failure. The
    // /stop route already recorded "cancelled" + emitted the event, so re-read
    // the DB and leave it alone if so.
    const { data: current } = await supabase
      .from("agent_sessions")
      .select("status")
      .eq("id", input.sessionId)
      .maybeSingle();
    if (err instanceof AgentCancelledError || current?.status === "cancelled") {
      finalState = { ...state, status: "cancelled" };
    } else {
      const message = err instanceof Error ? err.message : String(err);
      await emitEvent(supabase, input.sessionId, {
        userId: input.userId,
        agent: "planning",
        eventType: "task_failed",
        message,
        status: "failed",
      });
      await persistFinalState(input.sessionId, {
        ...state,
        status: "failed",
        errorMessage: message,
      });
      finalState = { ...state, status: "failed", errorMessage: message };
    }
  } finally {
    inFlightSessions.delete(input.sessionId);
    if (finalState?.status !== "approval_required") {
      await browserManager.destroySession(input.sessionId, "completed");
    }
  }
}

/** Enqueue a fire-and-forget run. The API route returns before completion. */
export function enqueueStart(input: StartRunInput): void {
  jobQueue.enqueue(() => runToCompletion(input));
  keepAlive();
}

export function enqueueResume(input: ResumeRunInput): void {
  jobQueue.enqueue(() => runToCompletion(input));
  keepAlive();
}

/**
 * The route answers 202 straight away. On serverless the instance can be frozen
 * once the response is sent, so keep the request open in the background until
 * the queue drains (Next's after() maps to Vercel's waitUntil).
 */
function keepAlive(): void {
  try {
    after(() => jobQueue.drain());
  } catch {
    // Outside a request (scripts, tests) there is nothing to keep alive.
  }
}

/** Validate the target URL (SSRF) before anything is queued. */
export async function validateStartTarget(targetUrl: string): Promise<URL> {
  return validateTargetUrl(targetUrl);
}