// =============================================================================
// app/api/auth/login/route.ts
// Verify a password against the salted scrypt record and issue a JWT.
// =============================================================================

import { api, jsonOk } from "@/server/api/handler";
import { readJson } from "@/server/api/body";
import { parseOrThrow, loginSchema } from "@/server/security/validation";
import { checkRateLimit } from "@/server/security/rate-limit";
import { AuthenticationError } from "@/server/security/errors";
import { clientIp, attachSessionCookies, issueSession } from "@/server/auth/session";
import { verifyLogin } from "@/server/auth/users";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const POST = api(async (req: Request) => {
  const body = parseOrThrow(loginSchema, await readJson(req), "sign-in");

  // Rate limit per IP + account so one noisy client cannot spray passwords.
  checkRateLimit(`login:${clientIp(req)}:${body.email}`, "authLogin");

  const row = await verifyLogin(body.email, body.password);
  if (!row) {
    // Deliberately generic: do not reveal whether the email exists.
    throw new AuthenticationError("Invalid email or password");
  }

  const session = await issueSession(row);
  const response = jsonOk(
    {
      user: session.user,
      token: session.token,
      expiresAt: session.expiresAt,
    },
    { headers: { "Cache-Control": "no-store" } }
  );
  attachSessionCookies(response, session);
  return response;
});
