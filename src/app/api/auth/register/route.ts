// =============================================================================
// app/api/auth/register/route.ts
// Create an account with a salted scrypt password hash, then issue a JWT.
// =============================================================================

import { api, jsonOk } from "@/server/api/handler";
import { readJson } from "@/server/api/body";
import { parseOrThrow, registerSchema } from "@/server/security/validation";
import { checkRateLimit } from "@/server/security/rate-limit";
import { clientIp, attachSessionCookies, issueSession } from "@/server/auth/session";
import { createUser } from "@/server/auth/users";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const POST = api(async (req: Request) => {
  checkRateLimit(`register:${clientIp(req)}`, "authRegister");

  const body = parseOrThrow(registerSchema, await readJson(req), "registration");
  const row = await createUser(body);
  const session = await issueSession(row);

  const response = jsonOk(
    {
      user: session.user,
      token: session.token,
      expiresAt: session.expiresAt,
    },
    { status: 201, headers: { "Cache-Control": "no-store" } }
  );
  attachSessionCookies(response, session);
  return response;
});
