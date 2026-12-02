// =============================================================================
// app/api/auth/logout/route.ts
// Clear the web session. Pass { allDevices: true } to bump token_version and
// revoke every JWT issued to the account.
// =============================================================================

import { api, jsonOk } from "@/server/api/handler";
import { clearSessionCookies, requireUser } from "@/server/auth/session";
import { bumpTokenVersion } from "@/server/auth/users";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const POST = api(async (req: Request) => {
  let allDevices = false;
  try {
    const body = (await req.json()) as { allDevices?: unknown };
    allDevices = body?.allDevices === true;
  } catch {
    // An empty body is a normal logout.
  }

  try {
    const user = await requireUser(req);
    if (allDevices) await bumpTokenVersion(user.id);
  } catch {
    // Logging out an already-expired session is still a successful logout.
  }

  const response = jsonOk({ ok: true });
  clearSessionCookies(response);
  return response;
});
