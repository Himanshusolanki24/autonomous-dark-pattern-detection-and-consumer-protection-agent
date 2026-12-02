// =============================================================================
// server/db/subscriptions.ts
// Subscription accounts a user has added (from the extension or the web app).
// Every read/write is scoped by the authenticated user id — the API layer is
// the authorization boundary now that the server uses the service role.
// =============================================================================

import type { DbClient } from "@/server/supabase/types";
import type { Database } from "@/types/database";
import { ConflictError, NotFoundError } from "@/server/security/errors";

type SubscriptionRow = Database["public"]["Tables"]["subscriptions"]["Row"];
export type SubscriptionStatus = SubscriptionRow["status"];

export interface SubscriptionInput {
  serviceName: string;
  accountUrl: string;
  accountEmail?: string | null;
  planName?: string | null;
  price?: string | null;
  currency?: string;
  notes?: string | null;
  source?: "extension" | "manual";
}

export interface SubscriptionPatch {
  serviceName?: string;
  accountEmail?: string | null;
  planName?: string | null;
  price?: string | null;
  currency?: string;
  notes?: string | null;
  status?: SubscriptionStatus;
}

export interface SubscriptionDto {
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

export function normalizeDomain(url: string): string {
  try {
    return new URL(url).hostname.toLowerCase().replace(/^www\./, "");
  } catch {
    return url.toLowerCase();
  }
}

/**
 * Account URLs are stored without query strings or fragments. Billing pages
 * routinely put session ids and email addresses in them, and the extension
 * sends whatever the current tab shows.
 */
export function normalizeAccountUrl(url: string): string {
  try {
    const parsed = new URL(url);
    parsed.search = "";
    parsed.hash = "";
    return parsed.toString();
  } catch {
    return url;
  }
}

export function toSubscriptionDto(row: SubscriptionRow): SubscriptionDto {
  return {
    id: row.id,
    serviceName: row.service_name,
    domain: row.domain,
    accountUrl: row.account_url,
    accountEmail: row.account_email,
    planName: row.plan_name,
    price: row.price,
    currency: row.currency,
    status: row.status,
    source: row.source,
    notes: row.notes,
    lastCheckedAt: row.last_checked_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function listSubscriptions(
  db: DbClient,
  userId: string
): Promise<SubscriptionRow[]> {
  const { data, error } = await db
    .from("subscriptions")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(200);
  if (error) throw error;
  return data ?? [];
}

export async function getSubscriptionOwned(
  db: DbClient,
  userId: string,
  id: string
): Promise<SubscriptionRow> {
  const { data, error } = await db
    .from("subscriptions")
    .select("*")
    .eq("id", id)
    .eq("user_id", userId)
    .maybeSingle();
  if (error || !data) throw new NotFoundError("Subscription account not found");
  return data;
}

export async function createSubscription(
  db: DbClient,
  userId: string,
  input: SubscriptionInput
): Promise<SubscriptionRow> {
  const domain = normalizeDomain(input.accountUrl);
  const accountUrl = normalizeAccountUrl(input.accountUrl);

  const { data: existing } = await db
    .from("subscriptions")
    .select("id")
    .eq("user_id", userId)
    .eq("domain", domain)
    .maybeSingle();
  if (existing) {
    throw new ConflictError(`${domain} is already in your subscription list.`);
  }

  const { data, error } = await db
    .from("subscriptions")
    .insert({
      user_id: userId,
      service_name: input.serviceName,
      domain,
      account_url: accountUrl,
      account_email: input.accountEmail ?? null,
      plan_name: input.planName ?? null,
      price: input.price ?? null,
      currency: input.currency ?? "INR",
      status: "active",
      source: input.source ?? "manual",
      notes: input.notes ?? null,
    })
    .select("*")
    .single();
  if (error) {
    // The unique index is the race-safe backstop for the check above.
    if ((error as { code?: string }).code === "23505") {
      throw new ConflictError(`${domain} is already in your subscription list.`);
    }
    throw error;
  }
  return data;
}

export async function updateSubscription(
  db: DbClient,
  userId: string,
  id: string,
  patch: SubscriptionPatch
): Promise<SubscriptionRow> {
  await getSubscriptionOwned(db, userId, id);

  const values: Record<string, unknown> = {};
  if (patch.serviceName !== undefined) values.service_name = patch.serviceName;
  if (patch.accountEmail !== undefined) values.account_email = patch.accountEmail;
  if (patch.planName !== undefined) values.plan_name = patch.planName;
  if (patch.price !== undefined) values.price = patch.price;
  if (patch.currency !== undefined) values.currency = patch.currency;
  if (patch.notes !== undefined) values.notes = patch.notes;
  if (patch.status !== undefined) values.status = patch.status;

  const { data, error } = await db
    .from("subscriptions")
    .update(values)
    .eq("id", id)
    .eq("user_id", userId)
    .select("*")
    .single();
  if (error) throw error;
  return data;
}

export async function deleteSubscription(
  db: DbClient,
  userId: string,
  id: string
): Promise<void> {
  await getSubscriptionOwned(db, userId, id);
  const { error } = await db.from("subscriptions").delete().eq("id", id).eq("user_id", userId);
  if (error) throw error;
}
