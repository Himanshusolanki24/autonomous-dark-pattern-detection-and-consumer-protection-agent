// =============================================================================
// server/agent/start-run.ts
// Shared creation path for /api/agent/start and /api/cancellations.
// The caller handles auth, rate limiting and idempotency; this module creates
// the session (and, for cancellation goals, the task), validates an optional
// subscription account, and enqueues the graph run.
// =============================================================================

import { createClient } from "@/server/supabase/server";
import { getSubscriptionOwned, normalizeDomain } from "@/server/db/subscriptions";
import { ValidationError } from "@/server/security/errors";
import { validateStartTarget, enqueueStart } from "./runner";
import { emitEvent } from "./events";
import type { AuthedUser } from "@/server/auth/users";

export interface StartRunBody {
  goal: "cancel_subscription" | "detect_dark_patterns";
  targetUrl: string;
  subscriptionId?: string;
  /** Where the run was started. Metadata only; defaults to manual/web. */
  source?: "extension" | "manual";
}

export interface StartRunResult {
  sessionId: string;
  taskId: string | null;
  status: "running";
}

export async function createAndEnqueueRun(
  user: AuthedUser,
  body: StartRunBody,
  opts: { startedMessage: (serviceName: string) => string }
): Promise<StartRunResult> {
  await validateStartTarget(body.targetUrl);

  const supabase = await createClient();
  const isCancellation = body.goal === "cancel_subscription";
  let serviceName = new URL(body.targetUrl).hostname;
  let subscriptionId: string | null = null;
  const source: "extension" | "manual" = body.source === "extension" ? "extension" : "manual";

  if (body.subscriptionId) {
    const subscription = await getSubscriptionOwned(supabase, user.id, body.subscriptionId);

    if (!isCancellation) {
      throw new ValidationError("A subscription account can only be used for a cancellation run.");
    }
    if (normalizeDomain(body.targetUrl) !== subscription.domain) {
      throw new ValidationError("The target URL does not match that subscription account.");
    }

    subscriptionId = subscription.id;
    serviceName = subscription.service_name;
  }

  // An inspection is not a cancellation task. Keeping it out of the task table
  // means /tasks and /cancellations only show runs that can actually cancel.
  let taskId: string | null = null;
  if (isCancellation) {
    const { data: task, error: taskErr } = await supabase
      .from("cancellation_tasks")
      .insert({
        user_id: user.id,
        service_name: serviceName,
        target_url: body.targetUrl,
        subscription_id: subscriptionId,
        source,
        status: "running",
      })
      .select("id")
      .single();
    if (taskErr) throw taskErr;
    taskId = task.id;
  }

  const { data: session, error: sessionErr } = await supabase
    .from("agent_sessions")
    .insert({
      user_id: user.id,
      goal: body.goal,
      status: "running",
      current_stage: "perception",
      target_url: body.targetUrl,
      started_at: new Date().toISOString(),
      state: {
        goal: body.goal,
        targetUrl: body.targetUrl,
        subscriptionId,
        status: "running",
        actionCount: 0,
      },
    })
    .select("id")
    .single();
  if (sessionErr) throw sessionErr;

  if (taskId) {
    // Link the task to its agent session so /cancellations/[id]/stop can stop
    // the run and the runner can update this task when the run ends.
    await supabase
      .from("cancellation_tasks")
      .update({ agent_session_id: session.id })
      .eq("id", taskId);
  }

  if (subscriptionId) {
    await supabase
      .from("subscriptions")
      .update({ status: "cancelling", last_checked_at: new Date().toISOString() })
      .eq("id", subscriptionId)
      .eq("user_id", user.id);
  }

  await emitEvent(supabase, session.id, {
    userId: user.id,
    agent: "perception",
    eventType: "session_started",
    message: opts.startedMessage(serviceName),
    status: "running",
  });

  enqueueStart({
    sessionId: session.id,
    taskId: taskId ?? undefined,
    userId: user.id,
    goal: body.goal,
    targetUrl: body.targetUrl,
  });

  return { sessionId: session.id, taskId, status: "running" };
}
