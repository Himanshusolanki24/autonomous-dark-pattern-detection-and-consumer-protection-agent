// =============================================================================
// server/auth/password.ts
// Password hashing with scrypt + a unique random salt per user.
//
// We never store the password. The stored record is:
//   password_hash   – hex of the scrypt-derived key (64 bytes)
//   password_salt   – 16 random bytes, hex encoded, unique per user
//   password_params – "scrypt$N$r$p$keylen" so old records can be upgraded later
//
// scrypt is memory-hard and is in Node's standard library, so there is no
// native build step and no plaintext ever leaves this module.
// =============================================================================

import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";

const SCRYPT_N = 16384;
const SCRYPT_R = 8;
const SCRYPT_P = 1;
const KEY_LENGTH = 64;
const MAX_MEMORY = 128 * 1024 * 1024;
const PARAMS = `scrypt$${SCRYPT_N}$${SCRYPT_R}$${SCRYPT_P}$${KEY_LENGTH}`;

export interface PasswordRecord {
  hash: string;
  salt: string;
  params: string;
}

function derive(password: string, salt: string): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scryptCallback(
      password.normalize("NFKC"),
      salt,
      KEY_LENGTH,
      { N: SCRYPT_N, r: SCRYPT_R, p: SCRYPT_P, maxmem: MAX_MEMORY },
      (err, key) => {
        if (err) reject(err);
        else resolve(key as Buffer);
      }
    );
  });
}

/** Hash a password with a fresh 16-byte salt. */
export async function hashPassword(password: string): Promise<PasswordRecord> {
  const salt = randomBytes(16).toString("hex");
  const key = await derive(password, salt);
  return { hash: key.toString("hex"), salt, params: PARAMS };
}

/** Constant-time password check. Returns false for malformed records. */
export async function verifyPassword(
  password: string,
  record: Partial<PasswordRecord> | null | undefined
): Promise<boolean> {
  if (!record?.hash || !record?.salt) return false;
  try {
    const expected = Buffer.from(record.hash, "hex");
    if (expected.length !== KEY_LENGTH) return false;
    const actual = await derive(password, record.salt);
    return timingSafeEqual(actual, expected);
  } catch {
    return false;
  }
}

/**
 * A fixed record used to burn the same scrypt cost when an email does not
 * exist, so login response time does not reveal registered accounts.
 */
let dummyRecordPromise: Promise<PasswordRecord> | null = null;
export function getDummyPasswordRecord(): Promise<PasswordRecord> {
  dummyRecordPromise ??= hashPassword("trapkiller-timing-equalisation-only");
  return dummyRecordPromise;
}

/** Human-readable policy failure, or null when the password is acceptable. */
export function passwordProblem(password: string): string | null {
  if (password.length < 10) return "Use at least 10 characters.";
  if (password.length > 128) return "Use at most 128 characters.";
  if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
    return "Include at least one letter and one number.";
  }
  return null;
}
