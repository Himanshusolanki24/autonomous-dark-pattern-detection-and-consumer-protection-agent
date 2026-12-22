// =============================================================================
// server/auth/users.ts
// User records, login verification, the demo account and one-time extension
// pairing codes. All writes go through the admin client so auth works before a
// session exists (the dev store has no RLS; Supabase uses the service role).
// =============================================================================

import { createHash, randomBytes, randomInt, randomUUID } from "node:crypto";
import { createAdminClient } from "@/server/supabase/admin";
import { ConflictError, ValidationError } from "@/server/security/errors";
import {
  getDummyPasswordRecord,
  hashPassword,
  passwordProblem,
  verifyPassword,
} from "./password";

export const DEMO_USER_ID = "00000000-0000-4000-8000-000000000001";
export const DEMO_USER_EMAIL = "demo@trapkiller.dev";
export const DEMO_USER_NAME = "Demo User";


/** Only what the operator set. There is no built-in password: this repository is public. */
const demoPassword = () => process.env.DEMO_PASSWORD?.trim() || null;
const PAIRING_TTL_MS = 5 * 60 * 1000;
const PAIRING_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const DEV_PAIRING_PEPPER = "trapkiller-development-only-pairing-pepper";

export interface AppUserRow {
  id: string;
  email: string;
  name: string | null;
  avatar_url: string | null;
  /** Null for accounts that only use passkeys. */
  password_hash: string | null;
  password_salt: string | null;
  password_params: string | null;
  recovery_hash: string | null;
  token_version: number;
  created_at: string;
  updated_at: string;
}

export interface AuthedUser {
  id: string;
  email: string | null;
  name: string | null;
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function toAuthedUser(row: AppUserRow): AuthedUser {
  return { id: row.id, email: row.email, name: row.name ?? null };
}

function usersTable() {
  return createAdminClient().from("app_users");
}

/**
 * Keep the display profile in sync. In Postgres a trigger does this; the dev
 * store has no triggers, so insert explicitly and ignore duplicates.
 */
export async function ensureProfile(row: Pick<AppUserRow, "id" | "email" | "name" | "avatar_url">): Promise<void> {
  try {
    await createAdminClient()
      .from("profiles")
      .insert({
        id: row.id,
        email: row.email,
        full_name: row.name ?? null,
        avatar_url: row.avatar_url ?? null,
      });
  } catch {
    // Already exists (23505) or the store is unavailable — login still works.
  }
}

export async function findUserByEmail(email: string): Promise<AppUserRow | null> {
  const { data, error } = await usersTable()
    .select("*")
    .eq("email", normalizeEmail(email))
    .maybeSingle();
  if (error) return null;
  return (data as unknown as AppUserRow | null) ?? null;
}

export async function findUserById(id: string): Promise<AppUserRow | null> {
  const { data, error } = await usersTable().select("*").eq("id", id).maybeSingle();
  if (error) return null;
  return (data as unknown as AppUserRow | null) ?? null;
}

export interface CreateUserInput {
  email: string;
  /** Null makes an account that can only be opened with a passkey. */
  password: string | null;
  name?: string | null;
}

export async function createUser(input: CreateUserInput): Promise<AppUserRow> {
  const email = normalizeEmail(input.email);
  const problem = input.password === null ? null : passwordProblem(input.password);
  if (problem) throw new ValidationError(problem);

  const existing = await findUserByEmail(email);
  if (existing) throw new ConflictError("An account with this email already exists.");

  const record = input.password === null ? null : await hashPassword(input.password);
  const row = {
    id: randomUUID(),
    email,
    name: input.name?.trim() || null,
    avatar_url: null,
    password_hash: record?.hash ?? null,
    password_salt: record?.salt ?? null,
    password_params: record?.params ?? null,
    token_version: 1,
  };

  const { data, error } = await usersTable().insert(row).select("*").single();
  if (error) {
    // The dev store and Postgres both surface a unique violation as 23505.
    if ((error as { code?: string }).code === "23505") {
      throw new ConflictError("An account with this email already exists.");
    }
    throw error;
  }
  const created = data as unknown as AppUserRow;
  await ensureProfile(created);
  return created;
}

/** Returns the user row for valid credentials, otherwise null. */
export async function verifyLogin(email: string, password: string): Promise<AppUserRow | null> {
  const user = await findUserByEmail(email);
  // Older databases may hold a demo account created with a password that was once
  // published here, so typing one in only works when the operator has set it.
  const demoLocked = user?.id === DEMO_USER_ID && !demoPassword();
  if (!user?.password_hash || demoLocked) {
    // Burn the same scrypt cost so a missing account cannot be detected by timing.
    await verifyPassword(password, await getDummyPasswordRecord());
    return null;
  }
  const ok = await verifyPassword(password, {
    hash: user.password_hash,
    salt: user.password_salt ?? undefined,
    params: user.password_params ?? undefined,
  });
  return ok ? user : null;
}

/** Increment token_version, revoking every JWT issued before this call. */
export async function bumpTokenVersion(userId: string): Promise<void> {
  const user = await findUserById(userId);
  if (!user) return;
  await usersTable()
    .update({ token_version: (user.token_version ?? 1) + 1 })
    .eq("id", userId);
}

let demoPromise: Promise<AppUserRow | null> | null = null;

/**
 * The built-in account used when AUTH_REQUIRED=false, for scripts and tests.
 * It is idempotent. Its password follows DEMO_PASSWORD, or is random when that is unset.
 */
export async function ensureDemoUser(): Promise<AppUserRow | null> {
  demoPromise ??= (async () => {
    const existing = await findUserByEmail(DEMO_USER_EMAIL);
    const chosen = demoPassword();
    if (existing) {
      const current = {
        hash: existing.password_hash ?? undefined,
        salt: existing.password_salt ?? undefined,
        params: existing.password_params ?? undefined,
      };
      if (!chosen || (await verifyPassword(chosen, current))) return existing;
      const next = await hashPassword(chosen);
      await usersTable()
        .update({ password_hash: next.hash, password_salt: next.salt, password_params: next.params })
        .eq("id", existing.id);
      return existing;
    }

    const record = await hashPassword(chosen ?? randomBytes(32).toString("base64url"));
    const row = {
      id: DEMO_USER_ID,
      email: DEMO_USER_EMAIL,
      name: DEMO_USER_NAME,
      avatar_url: null,
      password_hash: record.hash,
      password_salt: record.salt,
      password_params: record.params,
      token_version: 1,
    };
    const { data, error } = await usersTable().insert(row).select("*").single();
    if (error) {
      if ((error as { code?: string }).code === "23505") return findUserByEmail(DEMO_USER_EMAIL);
      console.warn("[auth] could not create the demo user:", error);
      return null;
    }
    const created = data as unknown as AppUserRow;
    await ensureProfile(created);
    return created;
  })();
  return demoPromise;
}

/** Test helper: allow the demo seed to run again after a store reset. */
export function resetDemoUserCache(): void {
  demoPromise = null;
}

// -----------------------------------------------------------------------------
// Extension pairing codes
// -----------------------------------------------------------------------------

export function pairingPepper(): string {
  return (
    process.env.AUTH_PAIRING_PEPPER ??
    process.env.AUTH_JWT_SECRET ??
    process.env.APP_AUTH_SECRET ??
    DEV_PAIRING_PEPPER
  );
}

/** Codes are stored as a SHA-256 hash, never in plaintext. */
export function hashPairingCode(code: string): string {
  return createHash("sha256")
    .update(`${code.trim().toUpperCase()}:${pairingPepper()}`)
    .digest("hex");
}

function newPairingCode(): string {
  let code = "";
  for (let i = 0; i < 8; i += 1) {
    code += PAIRING_ALPHABET[randomInt(0, PAIRING_ALPHABET.length)];
  }
  return code;
}

export async function createPairingCode(userId: string): Promise<{
  code: string;
  expiresAt: string;
}> {
  const code = newPairingCode();
  const expiresAt = new Date(Date.now() + PAIRING_TTL_MS).toISOString();
  const { error } = await createAdminClient()
    .from("extension_pairings")
    .insert({
      user_id: userId,
      code_hash: hashPairingCode(code),
      expires_at: expiresAt,
      used_at: null,
    });
  if (error) throw error;
  return { code, expiresAt };
}

/** Single-use: marks the row used before returning the user. */
export async function consumePairingCode(code: string): Promise<AppUserRow | null> {
  const trimmed = code.trim().toUpperCase();
  if (!/^[A-Z2-9]{8}$/.test(trimmed)) return null;

  const admin = createAdminClient();
  const { data, error } = await admin
    .from("extension_pairings")
    .select("*")
    .eq("code_hash", hashPairingCode(trimmed))
    .maybeSingle();
  if (error || !data) return null;

  const pairing = data as unknown as {
    id: string;
    user_id: string;
    expires_at: string;
    used_at: string | null;
  };
  if (pairing.used_at) return null;
  if (new Date(pairing.expires_at).getTime() <= Date.now()) return null;

  // Conditional update: the first redemption wins, even under a race.
  const { data: claimed } = await admin
    .from("extension_pairings")
    .update({ used_at: new Date().toISOString() })
    .eq("id", pairing.id)
    .is("used_at", null)
    .select("id");
  if (!claimed || claimed.length !== 1) return null;

  return findUserById(pairing.user_id);
}
