// =============================================================================
// app/api/subscriptions/[id]/route.ts
// PATCH — edit an account. DELETE — remove it.
// =============================================================================

import { createClient } from "@/server/supabase/server";
import { api, jsonOk } from "@/server/api/handler";
import { readJson } from "@/server/api/body";
import { requireUser } from "@/server/auth/session";
import { checkRateLimit } from "@/server/security/rate-limit";
import { parseOrThrow, subscriptionPatchSchema } from "@/server/security/validation";
import {
  deleteSubscription,
  toSubscriptionDto,
  updateSubscription,
} from "@/server/db/subscriptions";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const PATCH = api(async (req: Request, ctx) => {
  const user = await requireUser(req);
  const { id } = await ctx.params;
  checkRateLimit(user.id, "subscriptions");

  const body = parseOrThrow(subscriptionPatchSchema, await readJson(req), "subscription");
  const db = await createClient();
  const row = await updateSubscription(db, user.id, id, body);

  return jsonOk({ subscription: toSubscriptionDto(row) });
});

export const DELETE = api(async (req: Request, ctx) => {
  const user = await requireUser(req);
  const { id } = await ctx.params;
  checkRateLimit(user.id, "subscriptions");

  const db = await createClient();
  await deleteSubscription(db, user.id, id);
  return jsonOk({ ok: true });
});
