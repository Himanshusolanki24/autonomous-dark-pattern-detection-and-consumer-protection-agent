// =============================================================================
// server/auth/recovery.ts
// One recovery code per account, for when every passkey is lost. 20 characters
// from a 32-letter alphabet is 100 bits, so a plain keyed hash is enough: there
// is nothing to guess. Using a code replaces it.
// =============================================================================

import { createHmac, randomInt } from "node:crypto";
import { createAdminClient } from "@/server/supabase/admin";
import { findUserByEmail, pairingPepper, type AppUserRow } from "./users";

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const LENGTH = 20;

const normalize = (code: string) => code.toUpperCase().replace(/[^A-Z0-9]/g, "");
const hash = (code: string) => createHmac("sha256", pairingPepper()).update(`recovery:${normalize(code)}`).digest("hex");

/** Replaces any earlier code. The plain code is returned once and never stored. */
export async function newRecoveryCode(userId: string): Promise<string> {
  const raw = Array.from({ length: LENGTH }, () => ALPHABET[randomInt(0, ALPHABET.length)]).join("");
  const { error } = await createAdminClient().from("app_users").update({ recovery_hash: hash(raw) }).eq("id", userId);
  if (error) throw new Error(`Could not save the recovery code: ${error.message}`);
  return raw.match(/.{5}/g)!.join("-");
}

/** Signs the person in once. Null for a wrong email or code, without saying which. */
export async function spendRecoveryCode(email: string, code: string): Promise<AppUserRow | null> {
  const user = await findUserByEmail(email);
  if (!user || normalize(code).length !== LENGTH) return null;
  // Matching on the hash in the update means two requests cannot both spend it.
  const { data } = await createAdminClient()
    .from("app_users")
    .update({ recovery_hash: null })
    .eq("id", user.id)
    .eq("recovery_hash", hash(code))
    .select("id");
  return data?.length === 1 ? user : null;
}
