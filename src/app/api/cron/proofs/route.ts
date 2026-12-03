// =============================================================================
// app/api/cron/proofs/route.ts
// GET — deletes proof objects older than the retention window.
//
// Runs daily from vercel.json. The Storage API is used instead of a Postgres
// job so retention works without pg_cron; the SQL helper remains available.
// =============================================================================

import { NextResponse } from "next/server";
import { createAdminClient } from "@/server/supabase/admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const RETENTION_MS = 7 * 24 * 60 * 60 * 1000;
const BUCKET = "agent-proofs";
const PAGE = 1000;

type Entry = {
  name: string;
  id: string | null;
  created_at?: string | null;
};

export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  const authorized = secret
    ? req.headers.get("authorization") === `Bearer ${secret}`
    : (req.headers.get("user-agent") ?? "").includes("vercel-cron");

  if (!authorized) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const storage = createAdminClient().storage.from(BUCKET);
  const cutoff = Date.now() - RETENTION_MS;
  let scanned = 0;
  let removed = 0;

  async function list(path: string): Promise<Entry[]> {
    const { data, error } = await storage.list(path, { limit: PAGE });
    if (error) throw new Error(`list ${path || "/"}: ${error.message}`);
    return (data ?? []) as Entry[];
  }

  try {
    for (const user of await list("")) {
      for (const session of await list(user.name)) {
        const files = await list(`${user.name}/${session.name}`);
        const expired = files
          .filter((file) => file.created_at && new Date(file.created_at).getTime() < cutoff)
          .map((file) => `${user.name}/${session.name}/${file.name}`);
        scanned += files.length;
        if (expired.length === 0) continue;

        const { error } = await storage.remove(expired);
        if (error) throw new Error(`remove: ${error.message}`);
        removed += expired.length;
      }
    }
  } catch (err) {
    console.error("[cron] proof cleanup failed:", (err as Error).message);
    return NextResponse.json({ error: "cleanup failed", scanned, removed }, { status: 500 });
  }

  return NextResponse.json({ scanned, removed, retentionDays: 7 });
}
