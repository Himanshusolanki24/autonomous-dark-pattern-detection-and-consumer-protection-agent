// =============================================================================
// app/api/overview/route.ts
// GET: everything the first screen shows, counted from this person's own rows.
// `tz` is the browser's time zone, so "today" means their today.
// =============================================================================

import { api, jsonOk } from "@/server/api/handler";
import { requireUser } from "@/server/auth/session";
import { createClient } from "@/server/supabase/server";
import { createAdminClient } from "@/server/supabase/admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const DAYS = 14;

function dayIn(zone: string | null): (iso: string | Date) => string {
  // en-CA writes dates as 2026-12-23.
  const make = (timeZone?: string) => new Intl.DateTimeFormat("en-CA", { timeZone, dateStyle: "short" });
  let format: Intl.DateTimeFormat;
  try {
    format = make(zone ?? "UTC");
  } catch {
    format = make("UTC");
  }
  return (iso) => format.format(new Date(iso));
}

const hostOf = (url: string) => {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
};

export const GET = api(async (req: Request) => {
  const user = await requireUser(req);
  const db = await createClient();
  const day = dayIn(new URL(req.url).searchParams.get("tz"));
  const since = new Date(Date.now() - DAYS * 86_400_000).toISOString();

  const [sessions, tasks, detections, events, pairings] = await Promise.all([
    db.from("agent_sessions").select("*").eq("user_id", user.id).order("created_at", { ascending: false }).limit(6),
    db.from("cancellation_tasks").select("*").eq("user_id", user.id).order("created_at", { ascending: false }).limit(50),
    db
      .from("dark_pattern_detections")
      .select("session_id, pattern_type, created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(1000),
    db
      .from("agent_events")
      .select("created_at")
      .eq("user_id", user.id)
      .gte("created_at", since)
      .order("created_at", { ascending: false })
      .limit(1000),
    createAdminClient().from("extension_pairings").select("used_at").eq("user_id", user.id),
  ]);
  const failed = [sessions, tasks, detections, events, pairings].find((r) => r.error);
  if (failed) throw new Error("The overview could not be read");

  const found = detections.data ?? [];
  const byType = new Map<string, number>();
  for (const d of found) byType.set(d.pattern_type, (byType.get(d.pattern_type) ?? 0) + 1);

  const perDay = new Map<string, number>();
  for (const e of events.data ?? []) perDay.set(day(e.created_at), (perDay.get(day(e.created_at)) ?? 0) + 1);

  return jsonOk(
    {
      name: user.name,
      runs: (sessions.data ?? []).map((s) => ({
        id: s.id,
        name: (tasks.data ?? []).find((t) => t.agent_session_id === s.id)?.service_name ?? hostOf(s.target_url),
        kind: s.goal === "cancel_subscription" ? "cancel" : "inspect",
        status: s.status,
        startedAt: s.started_at ?? s.created_at,
        traps: found.filter((d) => d.session_id === s.id).length,
      })),
      traps: {
        total: found.length,
        byType: [...byType].map(([type, count]) => ({ type, count })).sort((a, b) => b.count - a.count),
      },
      days: Array.from({ length: DAYS }, (_, i) => {
        const date = day(new Date(Date.now() - (DAYS - 1 - i) * 86_400_000));
        return { date, steps: perDay.get(date) ?? 0 };
      }),
      extensionConnected: (pairings.data ?? []).some((p) => p.used_at),
    },
    { headers: { "Cache-Control": "no-store" } }
  );
});
