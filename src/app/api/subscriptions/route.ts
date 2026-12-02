// =============================================================================
// app/api/subscriptions/route.ts
// GET — the signed-in user's subscription accounts.
// POST — add an account (used by the extension and the Connections page).
// =============================================================================

import { createClient } from "@/server/supabase/server";
import { api, jsonOk } from "@/server/api/handler";
import { readJson } from "@/server/api/body";
import { requireUser } from "@/server/auth/session";
import { checkRateLimit } from "@/server/security/rate-limit";
import { parseOrThrow, subscriptionCreateSchema } from "@/server/security/validation";
import {
  createSubscription,
  listSubscriptions,
  toSubscriptionDto,
} from "@/server/db/subscriptions";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const GET = api(async (req: Request) => {
  const user = await requireUser(req);
  const db = await createClient();
  const rows = await listSubscriptions(db, user.id);

  return jsonOk(
    { subscriptions: rows.map(toSubscriptionDto) },
    { headers: { "Cache-Control": "no-store" } }
  );
});

export const POST = api(async (req: Request) => {
  const user = await requireUser(req);
  checkRateLimit(user.id, "subscriptions");

  const body = parseOrThrow(subscriptionCreateSchema, await readJson(req), "subscription");
  const db = await createClient();
  const row = await createSubscription(db, user.id, body);

  return jsonOk({ subscription: toSubscriptionDto(row) }, { status: 201 });
});
