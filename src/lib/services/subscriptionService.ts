"use client";

import { api } from "@/lib/api";

export type SubscriptionStatus = "active" | "cancelling" | "cancelled" | "paused";

export interface SubscriptionAccount {
  id: string;
  serviceName: string;
  domain: string;
  accountUrl: string;
  accountEmail: string | null;
  planName: string | null;
  price: string | null;
  currency: string;
  status: SubscriptionStatus;
  source: string;
  notes: string | null;
  lastCheckedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface SubscriptionInput {
  serviceName: string;
  accountUrl: string;
  accountEmail?: string;
  planName?: string;
  price?: string;
  currency?: string;
  notes?: string;
  source?: "extension" | "manual";
}

export async function fetchSubscriptions(): Promise<SubscriptionAccount[]> {
  const res = await api.get<{ subscriptions: SubscriptionAccount[] }>("/api/subscriptions");
  return res.subscriptions ?? [];
}

export async function addSubscription(input: SubscriptionInput): Promise<SubscriptionAccount> {
  const res = await api.post<{ subscription: SubscriptionAccount }>("/api/subscriptions", input);
  return res.subscription;
}

export async function patchSubscription(
  id: string,
  patch: Partial<Pick<SubscriptionAccount, "serviceName" | "accountEmail" | "planName" | "price" | "currency" | "notes" | "status">>
): Promise<SubscriptionAccount> {
  const res = await api.patch<{ subscription: SubscriptionAccount }>(`/api/subscriptions/${id}`, patch);
  return res.subscription;
}

export async function removeSubscription(id: string): Promise<void> {
  await api.delete(`/api/subscriptions/${id}`);
}
