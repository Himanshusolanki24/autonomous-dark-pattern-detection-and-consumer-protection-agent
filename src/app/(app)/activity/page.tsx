"use client";

import { useDeferredValue, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Search } from "lucide-react";
import { PageHeader } from "@/components/ui/case";
import { ApiError } from "@/lib/api";
import { fetchActivity } from "@/lib/services/taskService";
import type { ActivityRecord, AgentId } from "@/lib/types";
import { cn } from "@/lib/utils";

const KINDS: { key: AgentId | "all"; label: string }[] = [
  { key: "all", label: "Everything" },
  { key: "perception", label: "Read the page" },
  { key: "detection", label: "Looked for tricks" },
  { key: "planning", label: "Decided" },
  { key: "action", label: "Clicked" },
  { key: "verification", label: "Checked the result" },
];

const DOT: Record<ActivityRecord["status"], string> = {
  success: "bg-[#59606d]",
  verified: "bg-marker",
  warning: "bg-[#ff8c42]",
  error: "bg-[#ff4f6e]",
};

function dayOf(iso: string): string {
  const midnight = new Date();
  midnight.setHours(0, 0, 0, 0);
  const days = Math.ceil((midnight.getTime() - new Date(iso).getTime()) / 86_400_000);
  if (days <= 0) return "Today";
  if (days === 1) return "Yesterday";
  return new Date(iso).toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" });
}

const timeOf = (iso: string) => new Date(iso).toLocaleTimeString([], { hour: "numeric", minute: "2-digit", second: "2-digit" });

export default function ActivityPage() {
  const [records, setRecords] = useState<ActivityRecord[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [kind, setKind] = useState<AgentId | "all">("all");
  const [query, setQuery] = useState("");
  const search = useDeferredValue(query.trim().toLowerCase());

  useEffect(() => {
    fetchActivity().then(setRecords, (err) =>
      setError(err instanceof ApiError ? err.message : "Your activity could not be loaded.")
    );
  }, []);

  const days = useMemo(() => {
    const groups = new Map<string, ActivityRecord[]>();
    for (const r of records ?? []) {
      if (kind !== "all" && r.agent !== kind) continue;
      if (search && !`${r.website} ${r.event}`.toLowerCase().includes(search)) continue;
      const day = dayOf(r.timestamp);
      groups.set(day, [...(groups.get(day) ?? []), r]);
    }
    return [...groups];
  }, [records, kind, search]);

  return (
    <div className="space-y-3.5">
      <PageHeader title="Activity" lede="Each step the agent took for you, newest first." />

      {error && (
        <p role="alert" className="rounded-2xl bg-danger-soft px-5 py-3.5 text-red-700">
          {error}
        </p>
      )}

      {records && records.length > 0 && (
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex min-w-0 flex-1 gap-1 overflow-x-auto pb-1" role="group" aria-label="Show">
            {KINDS.map(({ key, label }) => (
              <button
                key={key}
                type="button"
                aria-pressed={kind === key}
                onClick={() => setKind(key)}
                className={cn("relative shrink-0 rounded-full px-4 py-2.5 font-medium transition-colors", kind === key ? "text-[#1a1400]" : "text-zinc-600 hover:text-foreground")}
              >
                {kind === key && (
                  <motion.span layoutId="activity-kind" className="absolute inset-0 rounded-full bg-marker" transition={{ type: "spring", stiffness: 420, damping: 34 }} />
                )}
                <span className="relative">{label}</span>
              </button>
            ))}
          </div>
          <label className="relative w-full sm:w-60">
            <span className="sr-only">Search activity</span>
            <Search size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search"
              className="h-11 w-full rounded-full bg-surface pl-11 pr-4 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-brand"
            />
          </label>
        </div>
      )}

      {!records ? (
        !error && <div className="panel h-64 animate-pulse" aria-label="Loading" />
      ) : days.length === 0 ? (
        <div className="panel px-6 py-16 text-center">
          <p className="text-[24px] font-semibold tracking-[-0.03em]">{records.length ? "Nothing matches" : "No steps yet"}</p>
          <p className="mt-2 text-zinc-500">{records.length ? "Try another word or another filter." : "Start a run and each step lands here."}</p>
        </div>
      ) : (
        days.map(([day, items]) => (
          <section key={day} className="panel p-6 sm:p-7">
            <h2 className="text-[21px] font-semibold tracking-[-0.025em]">{day}</h2>
            <ol className="relative mt-5">
              {/* The thread the steps hang on, pulled down as the page opens. */}
              <motion.span
                aria-hidden="true"
                className="absolute bottom-3 left-[5px] top-3 w-0.5 origin-top bg-[#2f343d]"
                initial={{ scaleY: 0 }}
                animate={{ scaleY: 1 }}
                transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              />
              <AnimatePresence initial={false} mode="popLayout">
                {items.map((r, i) => (
                  <motion.li
                    key={r.id}
                    layout="position"
                    initial={{ opacity: 0, x: -14 }}
                    animate={{ opacity: 1, x: 0, transition: { delay: Math.min(i, 14) * 0.03 } }}
                    exit={{ opacity: 0 }}
                    className="relative flex gap-4 pb-4 pl-7 last:pb-0"
                  >
                    <span className={cn("absolute left-0 top-[7px] h-3 w-3 rounded-full ring-4 ring-surface", DOT[r.status])} aria-hidden="true" />
                    <p className="min-w-0 flex-1 [overflow-wrap:anywhere]">
                      {r.event} <span className="text-zinc-500">{r.website}</span>
                    </p>
                    <time dateTime={r.timestamp} className="shrink-0 text-[15px] text-zinc-500">
                      {timeOf(r.timestamp)}
                    </time>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ol>
          </section>
        ))
      )}
    </div>
  );
}
