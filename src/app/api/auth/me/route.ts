// =============================================================================
// app/api/auth/me/route.ts
// Current account for the web app and the extension. Bearer or cookie auth.
// =============================================================================

import { api, jsonOk } from "@/server/api/handler";
import { publicAuthConfig, requireUser } from "@/server/auth/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const GET = api(async (req: Request) => {
  const user = await requireUser(req);
  return jsonOk(
    { user, ...publicAuthConfig() },
    { headers: { "Cache-Control": "no-store" } }
  );
});
