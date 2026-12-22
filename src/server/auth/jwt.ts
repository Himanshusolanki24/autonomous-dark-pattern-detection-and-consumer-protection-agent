// =============================================================================
// server/auth/jwt.ts
// Short-lived, signed session tokens (JWT, HS256).
//
// The token carries only identity claims — never a password, role escalation
// flag, or merchant credential. A `ver` claim mirrors app_users.token_version
// so "sign out everywhere" can revoke every outstanding token by bumping the
// counter.
// =============================================================================

import { SignJWT, jwtVerify, type JWTPayload } from "jose";

export const JWT_ISSUER = "trapkiller";
export const JWT_AUDIENCE = "trapkiller-app";
export const SESSION_TTL_SECONDS = 7 * 24 * 60 * 60; // 7 days
const DEV_SECRET = "trapkiller-development-only-jwt-secret-change-me-please";

export interface SessionClaims {
  sub: string;
  email: string;
  name: string | null;
  ver: number;
  /** When the token was issued, in seconds. Set by verifySessionToken. */
  iat?: number;
}

let cachedSecret: Uint8Array | null = null;

function secretBytes(): Uint8Array {
  if (cachedSecret) return cachedSecret;

  const raw = process.env.AUTH_JWT_SECRET;
  if (raw) {
    if (raw.length < 32) {
      console.warn(
        "[auth] AUTH_JWT_SECRET is shorter than 32 characters. Use a long random value in production."
      );
    }
    cachedSecret = new TextEncoder().encode(raw);
    return cachedSecret;
  }

  // Never fall back to APP_AUTH_SECRET: that legacy shared secret is handed to
  // scripts and CI, so it must not also be able to sign session tokens.
  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "AUTH_JWT_SECRET is not set. Set a random value of at least 32 characters before starting in production."
    );
  }

  cachedSecret = new TextEncoder().encode(DEV_SECRET);
  return cachedSecret;
}

/** Test helper: forget the cached key after changing env vars. */
export function resetJwtSecretCache(): void {
  cachedSecret = null;
}

export async function signSessionToken(claims: SessionClaims): Promise<{
  token: string;
  expiresAt: string;
}> {
  const now = Math.floor(Date.now() / 1000);
  const expiresAt = new Date((now + SESSION_TTL_SECONDS) * 1000).toISOString();

  const token = await new SignJWT({
    email: claims.email,
    name: claims.name,
    ver: claims.ver,
  })
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setSubject(claims.sub)
    .setIssuer(JWT_ISSUER)
    .setAudience(JWT_AUDIENCE)
    .setIssuedAt(now)
    .setExpirationTime(now + SESSION_TTL_SECONDS)
    .sign(secretBytes());

  return { token, expiresAt };
}

export async function verifySessionToken(token: string): Promise<SessionClaims | null> {
  // Resolve the key outside the try block: a missing production secret is a
  // configuration error (500), not an invalid token (401).
  const secret = secretBytes();
  try {
    const { payload } = await jwtVerify(token, secret, {
      algorithms: ["HS256"],
      issuer: JWT_ISSUER,
      audience: JWT_AUDIENCE,
      clockTolerance: 5,
    });
    return claimsFromPayload(payload);
  } catch {
    return null;
  }
}

function claimsFromPayload(payload: JWTPayload): SessionClaims | null {
  if (
    typeof payload.sub !== "string" ||
    typeof payload.email !== "string" ||
    typeof payload.ver !== "number"
  ) {
    return null;
  }
  return {
    sub: payload.sub,
    email: payload.email,
    name: typeof payload.name === "string" ? payload.name : null,
    ver: payload.ver,
    iat: payload.iat,
  };
}
