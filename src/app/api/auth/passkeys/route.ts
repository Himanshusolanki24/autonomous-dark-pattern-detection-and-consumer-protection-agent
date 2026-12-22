// =============================================================================
// app/api/auth/passkeys/route.ts
// GET: how the signed-in person can get into this account.
// =============================================================================

import { api, jsonOk } from "@/server/api/handler";
import { listPasskeys } from "@/server/auth/passkeys";
import { requireUser } from "@/server/auth/session";
import { findUserById } from "@/server/auth/users";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const GET = api(async (req: Request) => {
  const user = await requireUser(req);
  const [row, passkeys] = await Promise.all([findUserById(user.id), listPasskeys(user.id)]);
  return jsonOk(
    {
      hasPassword: Boolean(row?.password_hash),
      hasRecoveryCode: Boolean(row?.recovery_hash),
      passkeys: passkeys.map((p) => ({
        id: p.id,
        name: p.name,
        synced: p.synced,
        createdAt: p.created_at,
        lastUsedAt: p.last_used_at,
      })),
    },
    { headers: { "Cache-Control": "no-store" } }
  );
});
