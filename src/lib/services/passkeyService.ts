"use client";

import {
  startAuthentication,
  startRegistration,
  WebAuthnError,
  type AuthenticationResponseJSON,
  type PublicKeyCredentialCreationOptionsJSON,
  type PublicKeyCredentialRequestOptionsJSON,
} from "@simplewebauthn/browser";
import { api, ApiError } from "@/lib/api";
import type { AuthUser } from "./authService";

export interface PasskeyInfo {
  id: string;
  name: string;
  synced: boolean;
  createdAt: string;
  lastUsedAt: string | null;
}

export interface SignInMethods {
  hasPassword: boolean;
  hasRecoveryCode: boolean;
  passkeys: PasskeyInfo[];
}

interface SessionResult {
  user: AuthUser;
  expiresAt: string;
  /** Present once, right after a new code was made. */
  recoveryCode?: string;
}

interface Ceremony<T> {
  challengeId: string;
  options: T;
}

const begin = <T>(body: object) => api.post<Ceremony<T>>("/api/auth/passkey/options", body);

async function create(action: "signup" | "add", extra: object = {}) {
  const { challengeId, options } = await begin<PublicKeyCredentialCreationOptionsJSON>({ action, ...extra });
  return { action, challengeId, response: await startRegistration({ optionsJSON: options }) };
}

async function answer(action: "signin" | "confirm") {
  const { challengeId, options } = await begin<PublicKeyCredentialRequestOptionsJSON>({ action });
  return { challengeId, response: await startAuthentication({ optionsJSON: options }) };
}

export async function passkeySignUp(email: string, name?: string): Promise<SessionResult> {
  return api.post("/api/auth/passkey/verify", await create("signup", { email, ...(name ? { name } : {}) }));
}

export async function passkeySignIn(): Promise<SessionResult> {
  return api.post("/api/auth/passkey/verify", { action: "signin", ...(await answer("signin")) });
}

export async function addPasskey(): Promise<void> {
  await api.post("/api/auth/passkey/verify", await create("add"));
}

/** Proof that the person is here right now, for DELETE /api/account. */
export function confirmWithPasskey(): Promise<{ challengeId: string; response: AuthenticationResponseJSON }> {
  return answer("confirm");
}

export const fetchSignInMethods = () => api.get<SignInMethods>("/api/auth/passkeys");
export const removePasskey = (id: string) => api.delete(`/api/auth/passkeys/${encodeURIComponent(id)}`);
export const recoverAccount = (email: string, code: string) =>
  api.post<SessionResult>("/api/auth/recovery", { email, code });
export const newRecoveryCode = () => api.put<{ recoveryCode: string }>("/api/auth/recovery");

/** Null when the person closed the prompt: that is a choice, not an error. */
export function passkeyMessage(err: unknown): string | null {
  if (err instanceof ApiError) return err.message;
  const name = err instanceof Error ? err.name : "";
  if (name === "NotAllowedError" || name === "AbortError") return null;
  if (err instanceof WebAuthnError && err.code === "ERROR_AUTHENTICATOR_PREVIOUSLY_REGISTERED") {
    return "This device already has a passkey for your account.";
  }
  if (name === "SecurityError") return "Passkeys do not work at this web address. Open TrapKiller at its main address.";
  return "This browser could not use a passkey. Try another way to sign in.";
}
