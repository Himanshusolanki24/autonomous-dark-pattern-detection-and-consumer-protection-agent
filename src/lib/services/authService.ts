"use client";

import { api } from "@/lib/api";

export interface AuthUser {
  id: string;
  email: string | null;
  name: string | null;
}

export interface AuthConfig {
  authRequired: boolean;
  demoEnabled: boolean;
  appUrl: string | null;
}

export interface AuthSessionResponse {
  user: AuthUser;
  token: string;
  expiresAt: string;
}

export async function fetchAuthConfig(): Promise<AuthConfig> {
  return api.get<AuthConfig>("/api/auth/config");
}

export async function fetchMe(): Promise<AuthConfig & { user: AuthUser }> {
  return api.get<AuthConfig & { user: AuthUser }>("/api/auth/me");
}

export async function signIn(email: string, password: string): Promise<AuthSessionResponse> {
  return api.post<AuthSessionResponse>("/api/auth/login", { email, password });
}

export async function register(
  email: string,
  password: string,
  name?: string
): Promise<AuthSessionResponse> {
  return api.post<AuthSessionResponse>("/api/auth/register", { email, password, name });
}

export async function demoSignIn(): Promise<AuthSessionResponse> {
  return api.post<AuthSessionResponse>("/api/auth/demo");
}

export async function signOut(allDevices = false): Promise<void> {
  await api.post("/api/auth/logout", { allDevices });
}

export interface PairingCode {
  code: string;
  expiresAt: string;
  appUrl: string | null;
}

export async function createPairingCode(): Promise<PairingCode> {
  return api.post<PairingCode>("/api/auth/pairing");
}
