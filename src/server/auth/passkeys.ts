// =============================================================================
// server/auth/passkeys.ts
// WebAuthn ceremonies: sign up, add a passkey, sign in, and confirm a sensitive
// action. Every ceremony is two calls: `begin*` stores a challenge, `finish*`
// consumes it once and checks the signed answer.
// =============================================================================

import { randomUUID } from "node:crypto";
import {
  generateAuthenticationOptions,
  generateRegistrationOptions,
  verifyAuthenticationResponse,
  verifyRegistrationResponse,
  type AuthenticationResponseJSON,
  type RegistrationResponseJSON,
} from "@simplewebauthn/server";
import { createAdminClient } from "@/server/supabase/admin";
import { AuthenticationError, ConflictError, NotFoundError, ValidationError } from "@/server/security/errors";
import type { Database } from "@/types/database";
import { newRecoveryCode } from "./recovery";
import { createUser, findUserByEmail, findUserById, normalizeEmail, type AppUserRow } from "./users";

type PasskeyRow = Database["public"]["Tables"]["passkeys"]["Row"];
type ChallengeRow = Database["public"]["Tables"]["passkey_challenges"]["Row"];
type Purpose = ChallengeRow["purpose"];

const TTL_MS = 5 * 60 * 1000;
const MAX_PASSKEYS = 10;

const FAILED = "That passkey could not be checked. Try again.";

/**
 * Passkeys belong to one site, named here from configuration and never from the
 * request, so a forged Host header cannot change which site is being signed for.
 */
export function relyingParty(): { id: string; origin: string; name: string } {
  const configured =
    process.env.NEXT_PUBLIC_APP_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : `http://localhost:${process.env.PORT || 3000}`);
  const url = new URL(configured);
  return { id: url.hostname, origin: url.origin, name: "TrapKiller" };
}

const passkeys = () => createAdminClient().from("passkeys");
const challenges = () => createAdminClient().from("passkey_challenges");

async function remember(
  purpose: Purpose,
  challenge: string,
  who: { userId?: string; email?: string; name?: string | null } = {}
): Promise<string> {
  const now = new Date();
  await challenges().delete().lt("expires_at", now.toISOString());
  const id = randomUUID();
  const { error } = await challenges().insert({
    id,
    purpose,
    challenge,
    user_id: who.userId ?? null,
    email: who.email ?? null,
    name: who.name ?? null,
    expires_at: new Date(now.getTime() + TTL_MS).toISOString(),
  });
  if (error) throw new Error(`Could not start the passkey request: ${error.message}`);
  return id;
}

/** Deleting returns the row to exactly one caller, which is what makes it single-use. */
async function consume(id: string, purpose: Purpose): Promise<ChallengeRow> {
  const { data } = await challenges().delete().eq("id", id).eq("purpose", purpose).select("*");
  const row = data?.[0];
  if (!row || new Date(row.expires_at).getTime() <= Date.now()) {
    throw new ValidationError("That request has expired. Try again.");
  }
  return row;
}

export async function listPasskeys(userId: string): Promise<PasskeyRow[]> {
  const { data, error } = await passkeys().select("*").eq("user_id", userId).order("created_at", { ascending: true });
  if (error) throw new Error(`Could not read passkeys: ${error.message}`);
  return data ?? [];
}

const descriptor = (p: PasskeyRow) => ({ id: p.id, transports: p.transports });

async function registrationOptions(userName: string, displayName: string, existing: PasskeyRow[]) {
  const rp = relyingParty();
  return generateRegistrationOptions({
    rpName: rp.name,
    rpID: rp.id,
    userName,
    userDisplayName: displayName,
    excludeCredentials: existing.map(descriptor),
    // Discoverable, so signing in needs no email; and always with a fingerprint, face or PIN.
    authenticatorSelection: { residentKey: "required", userVerification: "required" },
  });
}

/** A short name people recognise in the list, from the browser that made the passkey. */
export function deviceName(userAgent: string | null): string {
  const ua = userAgent ?? "";
  const device = /iPhone/.test(ua)
    ? "iPhone"
    : /iPad/.test(ua)
      ? "iPad"
      : /Android/.test(ua)
        ? "Android phone"
        : /Mac OS X/.test(ua)
          ? "Mac"
          : /Windows/.test(ua)
            ? "Windows PC"
            : /Linux/.test(ua)
              ? "Linux computer"
              : null;
  return device ?? "Passkey";
}

async function storePasskey(
  response: RegistrationResponseJSON,
  row: ChallengeRow,
  userId: () => Promise<string>,
  name: string
): Promise<void> {
  const rp = relyingParty();
  const result = await verifyRegistrationResponse({
    response,
    expectedChallenge: row.challenge,
    expectedOrigin: rp.origin,
    expectedRPID: rp.id,
    requireUserVerification: true,
  }).catch(() => null);
  if (!result?.verified) throw new ValidationError(FAILED);

  const { credential, credentialBackedUp } = result.registrationInfo;
  const taken = await passkeys().select("id").eq("id", credential.id);
  if (taken.data?.length) throw new ConflictError("That passkey is already in use.");

  const { error } = await passkeys().insert({
    id: credential.id,
    user_id: await userId(),
    public_key: Buffer.from(credential.publicKey).toString("base64url"),
    counter: credential.counter,
    transports: credential.transports ?? [],
    name,
    synced: credentialBackedUp,
  });
  if (error) throw new Error(`Could not save the passkey: ${error.message}`);
}

async function checkAssertion(response: AuthenticationResponseJSON, row: ChallengeRow): Promise<PasskeyRow> {
  const rp = relyingParty();
  const { data } = await passkeys().select("*").eq("id", response.id).maybeSingle();
  if (!data) throw new AuthenticationError("This passkey is not linked to an account here.");
  const result = await verifyAuthenticationResponse({
    response,
    expectedChallenge: row.challenge,
    expectedOrigin: rp.origin,
    expectedRPID: rp.id,
    requireUserVerification: true,
    credential: {
      id: data.id,
      publicKey: new Uint8Array(Buffer.from(data.public_key, "base64url")),
      counter: Number(data.counter),
      transports: data.transports,
    },
  }).catch(() => null);
  if (!result?.verified) throw new AuthenticationError(FAILED);

  await passkeys()
    .update({
      counter: result.authenticationInfo.newCounter,
      synced: result.authenticationInfo.credentialBackedUp,
      last_used_at: new Date().toISOString(),
    })
    .eq("id", data.id);
  return data;
}

// ── Sign up ──────────────────────────────────────────────────────────────────

export async function beginSignup(input: { email: string; name?: string | null }) {
  const email = normalizeEmail(input.email);
  if (await findUserByEmail(email)) throw new ConflictError("An account with this email already exists.");
  const name = input.name?.trim() || null;
  const options = await registrationOptions(email, name ?? email, []);
  return { challengeId: await remember("signup", options.challenge, { email, name }), options };
}

export async function finishSignup(
  challengeId: string,
  response: RegistrationResponseJSON,
  userAgent: string | null
): Promise<{ user: AppUserRow; recoveryCode: string }> {
  const row = await consume(challengeId, "signup");
  let user: AppUserRow | null = null;
  try {
    // The account is made only after the passkey has been checked.
    await storePasskey(
      response,
      row,
      async () => {
        user = await createUser({ email: row.email!, name: row.name, password: null });
        return user.id;
      },
      deviceName(userAgent)
    );
  } catch (error) {
    // Never leave behind an account that nobody can open.
    const made = user as AppUserRow | null;
    if (made) await createAdminClient().from("app_users").delete().eq("id", made.id);
    throw error;
  }
  return { user: user!, recoveryCode: await newRecoveryCode(user!.id) };
}

// ── Add another ──────────────────────────────────────────────────────────────

export async function beginAdd(userId: string) {
  const user = await findUserById(userId);
  if (!user) throw new NotFoundError("Account not found");
  const existing = await listPasskeys(userId);
  if (existing.length >= MAX_PASSKEYS) {
    throw new ValidationError(`An account can have ${MAX_PASSKEYS} passkeys. Remove one first.`);
  }
  const options = await registrationOptions(user.email, user.name ?? user.email, existing);
  return { challengeId: await remember("add", options.challenge, { userId }), options };
}

export async function finishAdd(
  userId: string,
  challengeId: string,
  response: RegistrationResponseJSON,
  userAgent: string | null
): Promise<void> {
  const row = await consume(challengeId, "add");
  if (row.user_id !== userId) throw new ValidationError(FAILED);
  await storePasskey(response, row, async () => userId, deviceName(userAgent));
}

// ── Sign in ──────────────────────────────────────────────────────────────────

export async function beginSignin() {
  const options = await generateAuthenticationOptions({ rpID: relyingParty().id, userVerification: "required" });
  return { challengeId: await remember("signin", options.challenge), options };
}

export async function finishSignin(challengeId: string, response: AuthenticationResponseJSON): Promise<AppUserRow> {
  const passkey = await checkAssertion(response, await consume(challengeId, "signin"));
  const user = await findUserById(passkey.user_id);
  if (!user) throw new AuthenticationError("This passkey is not linked to an account here.");
  return user;
}

// ── Confirm a sensitive action as the signed-in person ───────────────────────

export async function beginConfirm(userId: string) {
  const mine = await listPasskeys(userId);
  if (!mine.length) throw new ValidationError("This account has no passkey.");
  const options = await generateAuthenticationOptions({
    rpID: relyingParty().id,
    userVerification: "required",
    allowCredentials: mine.map(descriptor),
  });
  return { challengeId: await remember("confirm", options.challenge, { userId }), options };
}

/** Throws unless the answer came from one of this person's own passkeys. */
export async function finishConfirm(
  userId: string,
  challengeId: string,
  response: AuthenticationResponseJSON
): Promise<void> {
  const row = await consume(challengeId, "confirm");
  if (row.user_id !== userId) throw new AuthenticationError(FAILED);
  const passkey = await checkAssertion(response, row);
  if (passkey.user_id !== userId) throw new AuthenticationError(FAILED);
}

// ── Remove ───────────────────────────────────────────────────────────────────

export async function removePasskey(userId: string, id: string): Promise<void> {
  const [user, mine] = await Promise.all([findUserById(userId), listPasskeys(userId)]);
  if (!mine.some((p) => p.id === id)) throw new NotFoundError("Passkey not found");
  if (mine.length === 1 && !user?.password_hash) {
    throw new ValidationError("This is the only way into your account. Add another passkey first.");
  }
  const { error } = await passkeys().delete().eq("id", id).eq("user_id", userId);
  if (error) throw new Error(`Could not remove the passkey: ${error.message}`);
}
