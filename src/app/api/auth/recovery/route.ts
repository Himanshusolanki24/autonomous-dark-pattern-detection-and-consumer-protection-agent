// =============================================================================
// app/api/auth/recovery/route.ts
// POST: sign in once with a recovery code. Every other session is signed out,
// because a lost device may still be signed in. PUT: make a new code.
// =============================================================================

import { api, jsonOk } from "@/server/api/handler";
import { readJson } from "@/server/api/body";
import { newRecoveryCode, spendRecoveryCode } from "@/server/auth/recovery";
import { attachSessionCookies, clientIp, issueSession, requireRecentSignIn } from "@/server/auth/session";
import { bumpTokenVersion, findUserById } from "@/server/auth/users";
import { AuthenticationError } from "@/server/security/errors";
import { checkRateLimit } from "@/server/security/rate-limit";
import { parseOrThrow, recoverySchema } from "@/server/security/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store" };

export const POST = api(async (req: Request) => {
  const body = parseOrThrow(recoverySchema, await readJson(req), "recovery");
  checkRateLimit(`recovery:${clientIp(req)}`, "authLogin");

  const matched = await spendRecoveryCode(body.email, body.code);
  if (!matched) throw new AuthenticationError("That email and recovery code do not match.");
  await bumpTokenVersion(matched.id);
  const user = (await findUserById(matched.id)) ?? matched;

  const recoveryCode = await newRecoveryCode(user.id);
  const session = await issueSession(user);
  const response = jsonOk({ user: session.user, expiresAt: session.expiresAt, recoveryCode }, { headers: NO_STORE });
  attachSessionCookies(response, session);
  return response;
});

export const PUT = api(async (req: Request) => {
  const user = await requireRecentSignIn(req);
  return jsonOk({ recoveryCode: await newRecoveryCode(user.id) }, { headers: NO_STORE });
});
