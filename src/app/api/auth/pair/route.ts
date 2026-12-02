// =============================================================================
// app/api/auth/pair/route.ts
// Exchange an 8-character connection code for a signed JWT. Used by the
// extension; the response is a bearer token, not a cookie.
// =============================================================================

import { api, jsonOk } from "@/server/api/handler";
import { readJson } from "@/server/api/body";
import { parseOrThrow, pairCodeSchema } from "@/server/security/validation";
import { checkRateLimit } from "@/server/security/rate-limit";
import { AuthenticationError } from "@/server/security/errors";
import { clientIp, issueSession } from "@/server/auth/session";
import { consumePairingCode, toAuthedUser } from "@/server/auth/users";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const POST = api(async (req: Request) => {
  checkRateLimit(`pair:${clientIp(req)}`, "authPair");

  const body = parseOrThrow(pairCodeSchema, await readJson(req), "connection code");
  const user = await consumePairingCode(body.code);
  if (!user) {
    throw new AuthenticationError("That connection code is invalid or has expired.");
  }

  const session = await issueSession(user);
  return jsonOk(
    {
      token: session.token,
      expiresAt: session.expiresAt,
      user: toAuthedUser(user),
    },
    { headers: { "Cache-Control": "no-store" } }
  );
});
