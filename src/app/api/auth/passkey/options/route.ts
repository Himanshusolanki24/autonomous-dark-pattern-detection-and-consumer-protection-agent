// =============================================================================
// app/api/auth/passkey/options/route.ts
// POST: start a passkey ceremony. "add" needs a recent sign-in, so a borrowed
// session cannot quietly plant a passkey of its own.
// =============================================================================

import { api, jsonOk } from "@/server/api/handler";
import { readJson } from "@/server/api/body";
import { beginAdd, beginConfirm, beginSignin, beginSignup } from "@/server/auth/passkeys";
import { clientIp, requireAccount, requireRecentSignIn } from "@/server/auth/session";
import { checkRateLimit } from "@/server/security/rate-limit";
import { parseOrThrow, passkeyOptionsSchema } from "@/server/security/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const POST = api(async (req: Request) => {
  const body = parseOrThrow(passkeyOptionsSchema, await readJson(req), "passkey");
  checkRateLimit(`passkey:${clientIp(req)}`, "passkey");

  const result = await (async () => {
    switch (body.action) {
      case "signup":
        return beginSignup(body);
      case "signin":
        return beginSignin();
      case "add":
        return beginAdd((await requireRecentSignIn(req)).id);
      case "confirm":
        return beginConfirm((await requireAccount(req)).id);
    }
  })();
  return jsonOk(result, { headers: { "Cache-Control": "no-store" } });
});
