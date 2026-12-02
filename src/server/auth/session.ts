// =============================================================================
// server/auth/session.ts
// Session resolution for route handlers and server components.
//
// Two credentials are accepted:
//   • tk_session  — HttpOnly JWT cookie set by the web sign-in flow
//   • Bearer JWT  — used by the browser extension and scripts
//
// APP_AUTH_SECRET remains supported as a shared-secret service credential for
// local scripts; it is never accepted from a browser form.
// =============================================================================

import { randomBytes } from "node:crypto";
import { headers } from "next/headers";
import type { NextResponse } from "next/server";
import { AuthenticationError, AuthorizationError } from "@/server/security/errors";
import {
  DEMO_USER_EMAIL,
  DEMO_USER_ID,
  DEMO_USER_NAME,
  ensureDemoUser,
  findUserById,
  toAuthedUser,
  type AppUserRow,
  type AuthedUser,
} from "./users";
import { SESSION_TTL_SECONDS, signSessionToken, verifySessionToken } from "./jwt";

export const SESSION_COOKIE = "tk_session";
export const CSRF_COOKIE = "tk_csrf";
export const CSRF_HEADER = "x-csrf-token";

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

export interface SessionBundle {
  token: string;
  csrfToken: string;
  expiresAt: string;
  user: AuthedUser;
}

type AuthSource = "cookie" | "bearer" | "secret" | "demo";

interface AuthState {
  user: AuthedUser | null;
  source: AuthSource | null;
  tokenPresent: boolean;
  invalid: boolean;
}

/** Auth is mandatory in production; local dev keeps the zero-setup demo flow. */
export function authRequired(): boolean {
  if (process.env.AUTH_REQUIRED === "true") return true;
  if (process.env.AUTH_REQUIRED === "false") return false;
  return process.env.NODE_ENV === "production";
}

/** One-click demo sign-in. Off in production unless explicitly enabled. */
export function demoLoginEnabled(): boolean {
  if (process.env.DEMO_LOGIN_ENABLED === "true") return true;
  if (process.env.DEMO_LOGIN_ENABLED === "false") return false;
  return process.env.NODE_ENV !== "production";
}

export function publicAuthConfig(): {
  authRequired: boolean;
  demoEnabled: boolean;
  appUrl: string | null;
} {
  return {
    authRequired: authRequired(),
    demoEnabled: demoLoginEnabled(),
    appUrl: process.env.NEXT_PUBLIC_APP_URL ?? null,
  };
}

function parseCookies(header: string | null): Record<string, string> {
  if (!header) return {};
  const out: Record<string, string> = {};
  for (const part of header.split(";")) {
    const idx = part.indexOf("=");
    if (idx < 0) continue;
    const key = part.slice(0, idx).trim();
    const value = part.slice(idx + 1).trim();
    if (!key) continue;
    try {
      out[key] = decodeURIComponent(value);
    } catch {
      out[key] = value;
    }
  }
  return out;
}

async function requestMeta(req?: Request): Promise<{
  cookieHeader: string | null;
  authorization: string | null;
  origin: string | null;
  host: string | null;
  protocol: string | null;
  method: string;
}> {
  if (req) {
    return {
      cookieHeader: req.headers.get("cookie"),
      authorization: req.headers.get("authorization"),
      origin: req.headers.get("origin"),
      host: req.headers.get("host"),
      protocol: req.headers.get("x-forwarded-proto"),
      method: req.method.toUpperCase(),
    };
  }
  try {
    const h = await headers();
    return {
      cookieHeader: h.get("cookie"),
      authorization: h.get("authorization"),
      origin: h.get("origin"),
      host: h.get("host"),
      protocol: h.get("x-forwarded-proto"),
      method: "GET",
    };
  } catch {
    return {
      cookieHeader: null,
      authorization: null,
      origin: null,
      host: null,
      protocol: null,
      method: "GET",
    };
  }
}

function bearerToken(authorization: string | null): string | null {
  if (!authorization) return null;
  const match = /^Bearer\s+(.+)$/i.exec(authorization.trim());
  return match?.[1]?.trim() || null;
}

async function demoUser(): Promise<AuthedUser> {
  try {
    const row = await ensureDemoUser();
    if (row) return toAuthedUser(row);
  } catch (err) {
    console.warn("[auth] demo user unavailable:", err);
  }
  return { id: DEMO_USER_ID, email: DEMO_USER_EMAIL, name: DEMO_USER_NAME };
}

async function resolveAuth(req?: Request): Promise<AuthState> {
  const meta = await requestMeta(req);
  const cookies = parseCookies(meta.cookieHeader);
  const bearer = bearerToken(meta.authorization);
  const cookieToken = cookies[SESSION_COOKIE] ?? null;
  const token = bearer ?? cookieToken;
  const source: AuthSource | null = bearer ? "bearer" : cookieToken ? "cookie" : null;

  if (!token) {
    if (authRequired()) {
      return { user: null, source: null, tokenPresent: false, invalid: false };
    }
    return { user: await demoUser(), source: "demo", tokenPresent: false, invalid: false };
  }

  // Shared-secret service credential (scripts / CI). Never a browser session.
  const serviceSecret = process.env.APP_AUTH_SECRET;
  if (bearer && serviceSecret && bearer === serviceSecret) {
    return { user: await demoUser(), source: "secret", tokenPresent: true, invalid: false };
  }

  const claims = await verifySessionToken(token);
  if (!claims) {
    return { user: null, source, tokenPresent: true, invalid: true };
  }

  const row = await findUserById(claims.sub);
  if (!row) {
    return { user: null, source, tokenPresent: true, invalid: true };
  }
  if ((row.token_version ?? 1) !== claims.ver) {
    return { user: null, source, tokenPresent: true, invalid: true };
  }

  return { user: toAuthedUser(row), source, tokenPresent: true, invalid: false };
}

/** Server components: current user or null (never throws for a missing session). */
export async function getCurrentUser(): Promise<AuthedUser | null> {
  const state = await resolveAuth();
  return state.user;
}

function allowedOrigins(metaHost: string | null, metaProtocol: string | null): Set<string> {
  const allowed = new Set<string>();
  if (process.env.NEXT_PUBLIC_APP_URL) allowed.add(process.env.NEXT_PUBLIC_APP_URL.replace(/\/$/, ""));
  if (process.env.CORS_ORIGIN) {
    for (const origin of process.env.CORS_ORIGIN.split(",")) {
      const trimmed = origin.trim().replace(/\/$/, "");
      if (trimmed) allowed.add(trimmed);
    }
  }
  if (metaHost) {
    const protocol = metaProtocol ?? (metaHost.startsWith("localhost") ? "http" : "https");
    allowed.add(`${protocol}://${metaHost}`);
  }
  allowed.add("http://localhost:3000");
  return allowed;
}

/**
 * Route-handler guard. Pass the Request for state-changing calls so cookie
 * sessions are checked for CSRF (Origin + double-submit token). Bearer-token
 * calls from the extension are exempt from CSRF by design.
 */
export async function requireUser(req?: Request): Promise<AuthedUser> {
  const meta = await requestMeta(req);
  const state = await resolveAuth(req);

  if (!state.user) {
    if (state.invalid) {
      throw new AuthenticationError("Your session has expired. Please sign in again.");
    }
    throw new AuthenticationError();
  }

  if (state.source === "cookie" && !SAFE_METHODS.has(meta.method)) {
    const origin = meta.origin;
    if (origin) {
      const allowed = allowedOrigins(meta.host, meta.protocol);
      if (!allowed.has(origin.replace(/\/$/, ""))) {
        throw new AuthorizationError("Cross-origin request blocked");
      }
    }

    const cookies = parseCookies(meta.cookieHeader);
    const expected = cookies[CSRF_COOKIE];
    const provided = req?.headers.get(CSRF_HEADER) ?? null;
    // Require the double-submit token, not just a match when one happens to be
    // present: a session cookie without its CSRF cookie must not authorize a
    // state-changing request.
    if (!expected || provided !== expected) {
      throw new AuthenticationError("Invalid CSRF token. Refresh the page and try again.");
    }
  }

  return state.user;
}

export async function issueSession(row: AppUserRow): Promise<SessionBundle> {
  const user = toAuthedUser(row);
  const csrfToken = randomBytes(24).toString("hex");
  const { token, expiresAt } = await signSessionToken({
    sub: row.id,
    email: row.email,
    name: row.name ?? null,
    ver: row.token_version ?? 1,
  });
  return { token, csrfToken, expiresAt, user };
}

export function attachSessionCookies(response: NextResponse, session: SessionBundle): void {
  const secure = process.env.NODE_ENV === "production";
  response.cookies.set(SESSION_COOKIE, session.token, {
    httpOnly: true,
    sameSite: "lax",
    secure,
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
  response.cookies.set(CSRF_COOKIE, session.csrfToken, {
    httpOnly: false,
    sameSite: "lax",
    secure,
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export function clearSessionCookies(response: NextResponse): void {
  const secure = process.env.NODE_ENV === "production";
  response.cookies.set(SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure,
    path: "/",
    maxAge: 0,
  });
  response.cookies.set(CSRF_COOKIE, "", {
    httpOnly: false,
    sameSite: "lax",
    secure,
    path: "/",
    maxAge: 0,
  });
}

/** Client IP used for auth rate limiting. */
export function clientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || "unknown";
  return req.headers.get("x-real-ip") ?? "local";
}
