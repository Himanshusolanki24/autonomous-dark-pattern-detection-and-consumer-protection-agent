// =============================================================================
// app/api/auth/demo/route.ts
// One-click demo sign-in. Disabled in production unless DEMO_LOGIN_ENABLED=true.
// =============================================================================

import { api, jsonOk } from "@/server/api/handler";
import { attachSessionCookies, demoLoginEnabled, issueSession } from "@/server/auth/session";
import { ensureDemoUser } from "@/server/auth/users";
import { NotFoundError } from "@/server/security/errors";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const POST = api(async () => {
  if (!demoLoginEnabled()) throw new NotFoundError("Demo sign-in is not enabled");

  const row = await ensureDemoUser();
  if (!row) throw new Error("The demo account could not be created");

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
