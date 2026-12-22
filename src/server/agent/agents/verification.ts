// =============================================================================
// lib/agent/agents/verification.ts
// VERIFY: confirms the outcome with real evidence (page text + screenshot).
// Never trusts the agent's own assertion alone.
// =============================================================================

import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import type { AgentState } from "../state";
import type { NodeHandler, RuntimeContext } from "../graph";
import { perceive } from "@/server/browser/perception";
import { privateScreenshot } from "@/server/browser/private-screenshot";
import { emitEvent } from "../events";
import { recordOutcome } from "@/server/graph/neo4j";
import { createAdminClient } from "@/server/supabase/admin";

const PROOF_RETENTION_MS = 7 * 24 * 60 * 60 * 1000;

const SUCCESS_MARKERS = [
  "subscription is cancelled",
  "subscription has been cancelled",
  "cancellation confirmed",
  "cancellation complete",
  "membership cancelled",
  "successfully cancelled",
];

export const verifyNode: NodeHandler = async (
  state: AgentState,
  ctx: RuntimeContext
): Promise<Partial<AgentState>> => {
  const { browser, supabase, proofsDir } = ctx;
  if (!browser) {
    throw new Error("No browser session available for verify node");
  }

  await emitEvent(supabase, state.sessionId, {
    userId: state.userId,
    agent: "verification",
    eventType: "stage_started",
    message: "Verifying the outcome",
    status: "running",
  });

  const perception = await perceive(browser.page);
  const text = perception.visibleText.toLowerCase();

  // An inspection run is finished when the page has been read and the findings
  // are recorded — there is no cancellation outcome to confirm.
  const isInspection =
    state.goal === "detect_dark_patterns" || state.goal === "investigation";
  const confirmed =
    isInspection || perception.pageState === "success" || SUCCESS_MARKERS.some((m) => text.includes(m));

  // Graph memory: only runs verified against the page become "proven" paths.
  await recordOutcome(state.sessionId, state.goal, perception.url, confirmed ? "verified" : "unverified");

  // Capture proof regardless so the user always has evidence to inspect.
  // Production is serverless, so the private Supabase bucket is the durable
  // store; a local directory is only used by the zero-setup dev mode.
  let proofPath: string | undefined;
  try {
    const name = `proof_${state.sessionId}_${Date.now()}.png`;
    const png = await privateScreenshot(browser.page, { type: "png" });

    if (process.env.NEXT_PUBLIC_SUPABASE_URL) {
      const objectPath = `${state.userId}/${state.sessionId}/${name}`;
      const { error } = await createAdminClient()
        .storage.from("agent-proofs")
        .upload(objectPath, new Uint8Array(png), {
          contentType: "image/png",
          upsert: false,
          metadata: {
            expires_at: new Date(Date.now() + PROOF_RETENTION_MS).toISOString(),
          },
        });
      if (error) throw error;
      proofPath = objectPath;
    } else if (proofsDir) {
      await mkdir(proofsDir, { recursive: true });
      await writeFile(join(proofsDir, name), png);
      proofPath = join(proofsDir, name);
    }
  } catch (err) {
    console.warn(
      `[verification] proof capture failed for ${state.sessionId}:`,
      (err as Error).message
    );
    proofPath = undefined;
  }
  if (proofPath && state.taskId) {
    await supabase
      .from("cancellation_tasks")
      .update({ proof_screenshot_path: proofPath })
      .eq("id", state.taskId);
  }

  await emitEvent(supabase, state.sessionId, {
    userId: state.userId,
    agent: "verification",
    eventType: "verification_completed",
    message: isInspection
      ? "Inspection complete — findings recorded"
      : confirmed
        ? "Outcome verified — cancellation confirmed"
        : "Outcome not confirmed yet",
    status: confirmed ? "completed" : "running",
  });

  return {
    currentStage: "verification",
    status: confirmed ? "completed" : "failed",
    errorMessage: confirmed
      ? undefined
      : "Outcome not confirmed — no verification proof on page",
    evidence: confirmed
      ? isInspection
        ? `Inspected: ${perception.title} — ${text.slice(0, 120)}`
        : `Verified: ${perception.title} — ${text.slice(0, 120)}`
      : undefined,
    lastUrl: perception.url,
  };
};