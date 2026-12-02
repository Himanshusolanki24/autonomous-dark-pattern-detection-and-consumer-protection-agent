// =============================================================================
// app/api/agent/start/route.ts
// POST — start a guided agent run.
// Enforces auth, rate limit, idempotency and SSRF validation before enqueueing.
// The goal is always explicit: never inferred from the URL.
// =============================================================================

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

  const body = parseOrThrow(startAgentSchema, await readJson(req), "agent start");
  const response = await createAndEnqueueRun(user, body, {
    startedMessage: (serviceName) => `Agent session started for ${serviceName}`,
  });

  if (validIdempotencyKey(idempotencyKey)) {
    await storeResponse(user.id, idempotencyKey, response as unknown as Json);
  }

  return jsonOk(response, { status: 202 });
});
