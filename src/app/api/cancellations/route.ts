// =============================================================================
// app/api/cancellations/route.ts
// GET — list the user's cancellation tasks (with sessions).
// POST — start a guided run (delegates to the shared agent start path).
// =============================================================================

import { createClient } from "@/server/supabase/server";
import { api, jsonOk } from "@/server/api/handler";
import { readJson } from "@/server/api/body";
import { requireUser } from "@/server/auth/session";
import { parseOrThrow, startAgentSchema, validIdempotencyKey } from "@/server/security/validation";
import { checkRateLimit } from "@/server/security/rate-limit";
import { reserveKey, getCachedResponse, storeResponse } from "@/server/security/idempotency";
import { createAndEnqueueRun } from "@/server/agent/start-run";
import { ConflictError } from "@/server/security/errors";
import type { Json } from "@/types/database";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const GET = api(async (req: Request) => {
  const user = await requireUser(req);
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("cancellation_tasks")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(100);
  if (error) throw error;

  // A task keeps saying "running" while its session waits for a yes.
  const { data: waiting } = await supabase
    .from("agent_sessions")
    .select("id")
    .eq("user_id", user.id)
    .eq("status", "approval_required");
  const paused = new Set((waiting ?? []).map((session) => session.id));

  return jsonOk({
    tasks: (data ?? []).map((t) => ({
      id: t.id,
      serviceName: t.service_name,
      targetUrl: t.target_url,
      status: t.agent_session_id && paused.has(t.agent_session_id) ? "approval_required" : t.status,
      source: t.source,
      subscriptionId: t.subscription_id,
      requestedAt: t.requested_at,
      startedAt: t.started_at,
      approvedAt: t.approved_at,
      completedAt: t.completed_at,
      failureReason: t.failure_reason,
      sessionId: t.agent_session_id ?? null,
    })),
  });
});

export const POST = api(async (req: Request) => {
  const user = await requireUser(req);

  checkRateLimit(user.id, "agentStart");

  const idempotencyKey = req.headers.get("Idempotency-Key");
  if (validIdempotencyKey(idempotencyKey)) {
    const cached = await getCachedResponse(user.id, idempotencyKey);
    if (cached) return jsonOk(cached);
    const reserved = await reserveKey(user.id, idempotencyKey);
    if (!reserved) throw new ConflictError("Duplicate request for this idempotency key");
  }

  const body = parseOrThrow(startAgentSchema, await readJson(req), "cancellation");
  const response = await createAndEnqueueRun(user, body, {
    startedMessage: (serviceName) => `Cancellation started for ${serviceName}`,
  });

  if (validIdempotencyKey(idempotencyKey)) {
    await storeResponse(user.id, idempotencyKey, response as unknown as Json);
  }

  return jsonOk(response, { status: 202 });
});
