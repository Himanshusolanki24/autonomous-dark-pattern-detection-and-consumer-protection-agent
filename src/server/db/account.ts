// =============================================================================
// server/db/account.ts
// Permanent account deletion: running sessions, stored screenshots, then rows.
// =============================================================================

import { readdir, unlink } from "node:fs/promises";
import { join } from "node:path";
import { browserManager } from "@/server/browser/manager";
import { createAdminClient } from "@/server/supabase/admin";

const BUCKET = "agent-proofs";
const PAGE = 100;

/** Children first. Postgres would cascade; the in-memory store has no foreign keys. */
const OWNED_TABLES = [
  "agent_events",
  "dark_pattern_detections",
  "agent_approvals",
  "cancellation_tasks",
  "idempotency_keys",
  "subscriptions",
  "extension_pairings",
  "passkeys",
  "passkey_challenges",
  "audit_logs",
  "agent_sessions",
] as const;

async function deleteStoredProofs(userId: string): Promise<void> {
  const storage = createAdminClient().storage.from(BUCKET);
  const list = async (path: string) => {
    const { data, error } = await storage.list(path, { limit: PAGE });
    if (error) throw new Error(`Could not list screenshots: ${error.message}`);
    return data ?? [];
  };
  // Folders disappear once emptied, so keep reading the first page until none are left.
  for (let sessions = await list(userId); sessions.length; sessions = await list(userId)) {
    for (const session of sessions) {
      const folder = `${userId}/${session.name}`;
      for (let files = await list(folder); files.length; files = await list(folder)) {
        const { data, error } = await storage.remove(files.map((f) => `${folder}/${f.name}`));
        if (error) throw new Error(`Could not delete screenshots: ${error.message}`);
        if (!data?.length) throw new Error("Could not delete screenshots");
      }
    }
  }
}

async function deleteLocalProofs(sessionIds: string[]): Promise<void> {
  const dir = process.env.PROOFS_DIR ?? join(process.cwd(), ".proofs");
  const files = await readdir(dir).catch(() => [] as string[]);
  const mine = files.filter((f) => sessionIds.some((id) => f.startsWith(`proof_${id}_`)));
  await Promise.all(mine.map((f) => unlink(join(dir, f))));
}

/**
 * Screenshots go first: they live outside the database, and once the rows are gone
 * nothing points at them. Any failure throws with the account still in place, so
 * the person can simply try again.
 */
export async function deleteAccount(userId: string): Promise<void> {
  const db = createAdminClient();

  const { data: sessions, error } = await db.from("agent_sessions").select("id").eq("user_id", userId);
  if (error) throw new Error(`Could not read runs: ${error.message}`);
  const ids = (sessions ?? []).map((s) => s.id as string);

  if (ids.length) {
    const stopped = await db.from("agent_sessions").update({ status: "cancelled" }).eq("user_id", userId);
    if (stopped.error) throw new Error(`Could not stop runs: ${stopped.error.message}`);
  }
  await Promise.all(ids.map((id) => browserManager.killSession(id)));

  if (process.env.NEXT_PUBLIC_SUPABASE_URL) await deleteStoredProofs(userId);
  else await deleteLocalProofs(ids);

  for (const table of OWNED_TABLES) {
    const res = await db.from(table).delete().eq("user_id", userId);
    if (res.error) throw new Error(`Could not delete ${table}: ${res.error.message}`);
  }
  for (const table of ["profiles", "app_users"] as const) {
    const res = await db.from(table).delete().eq("id", userId);
    if (res.error) throw new Error(`Could not delete ${table}: ${res.error.message}`);
  }
}
