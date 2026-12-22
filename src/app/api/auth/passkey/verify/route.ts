// =============================================================================
// app/api/auth/passkey/verify/route.ts
// POST: finish a passkey ceremony. Signing up and signing in issue a session.
// "confirm" is finished by the route that needs it, such as DELETE /api/account.
// =============================================================================

import type { AuthenticationResponseJSON, RegistrationResponseJSON } from "@simplewebauthn/server";
import { api, jsonOk } from "@/server/api/handler";
import { readJson } from "@/server/api/body";
import { finishAdd, finishSignin, finishSignup } from "@/server/auth/passkeys";
import { attachSessionCookies, clientIp, issueSession, requireRecentSignIn } from "@/server/auth/session";
import type { AppUserRow } from "@/server/auth/users";
import { checkRateLimit } from "@/server/security/rate-limit";
import { parseOrThrow, passkeyVerifySchema } from "@/server/security/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store" };

export const POST = api(async (req: Request) => {
  const body = parseOrThrow(passkeyVerifySchema, await readJson(req), "passkey");
  const agent = req.headers.get("user-agent");

  if (body.action === "add") {
    const user = await requireRecentSignIn(req);
    await finishAdd(user.id, body.challengeId, body.response as unknown as RegistrationResponseJSON, agent);
    return jsonOk({ added: true }, { status: 201, headers: NO_STORE });
  }

  let user: AppUserRow;
  let recoveryCode: string | undefined;
  if (body.action === "signup") {
    checkRateLimit(`register:${clientIp(req)}`, "authRegister");
    ({ user, recoveryCode } = await finishSignup(
      body.challengeId,
      body.response as unknown as RegistrationResponseJSON,
      agent
    ));
  } else {
    user = await finishSignin(body.challengeId, body.response as unknown as AuthenticationResponseJSON);
  }

  const session = await issueSession(user);
  const response = jsonOk({ user: session.user, expiresAt: session.expiresAt, recoveryCode }, { headers: NO_STORE });
  attachSessionCookies(response, session);
  return response;
});
