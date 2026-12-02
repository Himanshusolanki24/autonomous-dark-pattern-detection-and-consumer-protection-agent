// =============================================================================
// app/api/auth/pairing/route.ts
// Create a single-use, 5-minute code that connects the browser extension to
// the signed-in account. Only the SHA-256 hash of the code is stored.
// =============================================================================

import { api, jsonOk } from "@/server/api/handler";
import { requireUser } from "@/server/auth/session";
import { checkRateLimit } from "@/server/security/rate-limit";
import { createPairingCode } from "@/server/auth/users";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const POST = api(async (req: Request) => {
  const user = await requireUser(req);
  checkRateLimit(user.id, "authPairing");

  const { code, expiresAt } = await createPairingCode(user.id);
  return jsonOk(
    {
      code,
      expiresAt,
      appUrl: process.env.NEXT_PUBLIC_APP_URL ?? null,
    },
    { status: 201, headers: { "Cache-Control": "no-store" } }
  );
});
