// =============================================================================
// app/api/auth/passkeys/[id]/route.ts
// DELETE: remove one passkey. Needs a recent sign-in.
// =============================================================================

import { api, jsonOk } from "@/server/api/handler";
import { removePasskey } from "@/server/auth/passkeys";
import { requireRecentSignIn } from "@/server/auth/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const DELETE = api(async (req: Request, ctx) => {
  const user = await requireRecentSignIn(req);
  await removePasskey(user.id, decodeURIComponent((await ctx.params).id));
  return jsonOk({ removed: true });
});
