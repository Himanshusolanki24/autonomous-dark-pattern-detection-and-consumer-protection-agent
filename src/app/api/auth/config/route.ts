// =============================================================================
// app/api/auth/config/route.ts
// Public auth configuration for the sign-in page and the extension.
// =============================================================================

import { api, jsonOk } from "@/server/api/handler";
import { publicAuthConfig } from "@/server/auth/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const GET = api(async () =>
  jsonOk(publicAuthConfig(), { headers: { "Cache-Control": "no-store" } })
);
