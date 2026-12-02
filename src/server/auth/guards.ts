// =============================================================================
// server/auth/guards.ts
// Backwards-compatible import point. Session resolution lives in session.ts.
// =============================================================================

export {
  requireUser,
  getCurrentUser,
  authRequired,
  demoLoginEnabled,
  publicAuthConfig,
  issueSession,
  attachSessionCookies,
  clearSessionCookies,
  clientIp,
  SESSION_COOKIE,
  CSRF_COOKIE,
  CSRF_HEADER,
  type SessionBundle,
} from "./session";

export type { AuthedUser } from "./users";
