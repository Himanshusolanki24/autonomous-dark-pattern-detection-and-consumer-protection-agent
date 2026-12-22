// =============================================================================
// app/api/account/route.ts
// DELETE: permanently delete the signed-in account. Asks for the password or a
// passkey again, so an unattended browser is not enough.
// =============================================================================

import type { AuthenticationResponseJSON } from "@simplewebauthn/server";
import { z } from "zod";
import { api, jsonOk } from "@/server/api/handler";
import { readJson } from "@/server/api/body";
import { finishConfirm } from "@/server/auth/passkeys";
import { clearSessionCookies, requireUser } from "@/server/auth/session";
import { DEMO_USER_ID, verifyLogin } from "@/server/auth/users";
import { deleteAccount } from "@/server/db/account";
import { AuthorizationError, ValidationError } from "@/server/security/errors";
import { checkRateLimit } from "@/server/security/rate-limit";
import { parseOrThrow, passkeyResponseSchema } from "@/server/security/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const schema = z.union([
  z.object({ password: z.string().min(1).max(256) }).strict(),
  z.object({ passkey: z.object({ challengeId: z.string().uuid(), response: passkeyResponseSchema }).strict() }).strict(),
]);

export const DELETE = api(async (req: Request) => {
  const user = await requireUser(req);
  if (user.id === DEMO_USER_ID) throw new AuthorizationError("The shared demo account cannot be deleted.");
  checkRateLimit(`delete:${user.id}`, "authLogin");

  const body = parseOrThrow(schema, await readJson(req), "account");
  if ("passkey" in body) {
    await finishConfirm(
      user.id,
      body.passkey.challengeId,
      body.passkey.response as unknown as AuthenticationResponseJSON
    );
  } else {
    const owner = user.email ? await verifyLogin(user.email, body.password) : null;
    if (owner?.id !== user.id) throw new ValidationError("That password is not right. Nothing was deleted.");
  }

  await deleteAccount(user.id);

  const response = jsonOk({ deleted: true });
  clearSessionCookies(response);
  return response;
});
