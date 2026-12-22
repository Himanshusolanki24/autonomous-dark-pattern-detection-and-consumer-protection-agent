"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/case";
import { Glow } from "@/components/ui/glow";
import { ApiError } from "@/lib/api";
import { fetchTasks } from "@/lib/services/taskService";
import type { CancellationTask, TaskStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

const VIEWS: { key: string; label: string; has: TaskStatus[]; empty: string }[] = [
  { key: "all", label: "All", has: ["waiting", "running", "approval", "blocked", "completed", "failed"], empty: "" },
  { key: "you", label: "Needs you", has: ["approval", "blocked"], empty: "Nothing is waiting for your yes." },
  { key: "now", label: "Running", has: ["waiting", "running"], empty: "Nothing is running right now." },
  { key: "done", label: "Cancelled", has: ["completed"], empty: "Nothing has been cancelled here yet." },
  { key: "not", label: "Not finished", has: ["failed"], empty: "Every run has finished." },
];

const WORDS: Record<TaskStatus, { label: string; tone: string }> = {
  waiting: { label: "Starting", tone: "text-zinc-600" },
  running: { label: "Working on it", tone: "text-zinc-600" },
  approval: { label: "Needs your yes", tone: "rounded-full bg-[#ff8c42] px-3 py-1 font-semibold text-[#1d0d02]" },
  blocked: { label: "Needs you", tone: "rounded-full bg-[#ff8c42] px-3 py-1 font-semibold text-[#1d0d02]" },
  completed: { label: "Cancelled", tone: "font-semibold text-brand" },
  failed: { label: "Not finished", tone: "text-zinc-500" },
};

const when = (iso: string) => new Date(iso).toLocaleString(undefined, { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

export default function TasksPage() {
  const [tasks, setTasks] = useState<CancellationTask[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [view, setView] = useState(VIEWS[0]);

  useEffect(() => {
    const load = () =>
      fetchTasks().then(
        (list) => {
          setTasks(list);
          setError(null);
        },
        (err) => setError(err instanceof ApiError ? err.message : "Your cancellations could not be loaded.")
      );
    void load();
    const timer = setInterval(() => document.visibilityState === "visible" && void load(), 6000);
    return () => clearInterval(timer);
  }, []);

  const shown = (tasks ?? []).filter((task) => view.has.includes(task.status));

  return (
    <div className="space-y-3.5">
      <PageHeader title="Cancellations" lede="Every run you started on this website, and how it ended.">
        <Button asChild size="lg">
          <Link href="/agent">New cancellation</Link>
        </Button>
      </PageHeader>

      {error && (
        <p role="alert" className="rounded-2xl bg-danger-soft px-5 py-3.5 text-red-700">
          {error}
        </p>
      )}

      {tasks && tasks.length > 0 && (
        <div className="flex gap-1 overflow-x-auto pb-1" role="group" aria-label="Show">
          {VIEWS.map((v) => {
            const count = tasks.filter((task) => v.has.includes(task.status)).length;
            const on = v.key === view.key;
            return (
              <button
                key={v.key}
                type="button"
                aria-pressed={on}
                onClick={() => setView(v)}
                className={cn("relative shrink-0 rounded-full px-4 py-2.5 font-medium transition-colors", on ? "text-[#1a1400]" : "text-zinc-600 hover:text-foreground")}
              >
                {on && (
                  <motion.span layoutId="task-view" className="absolute inset-0 rounded-full bg-marker" transition={{ type: "spring", stiffness: 420, damping: 34 }} />
                )}
                <span className="relative">
                  {v.label} {count > 0 && <span className=" opacity-70">{count}</span>}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {!tasks ? (
        !error && <div className="panel h-48 animate-pulse" aria-label="Loading" />
      ) : tasks.length === 0 ? (
        <div className="panel px-6 py-16 text-center">
          <p className="text-[24px] font-semibold tracking-[-0.03em]">Nothing to leave yet</p>
          <p className="mx-auto mt-2 max-w-md text-balance text-zinc-500">
            Send the agent to an account page. It finds the way out and asks you before the last click.
          </p>
        </div>
      ) : shown.length === 0 ? (
        <p className="panel px-6 py-12 text-center text-zinc-500">{view.empty}</p>
      ) : (
        <Glow className="p-2.5">
          <ul>
            <AnimatePresence initial={false} mode="popLayout">
              {shown.map((task, i) => (
                <motion.li
                  key={task.id}
                  layout
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0, transition: { delay: Math.min(i, 8) * 0.04 } }}
                  exit={{ opacity: 0 }}
                >
                  <Link
                    href={task.sessionId ? `/agent?session=${task.sessionId}` : "/agent"}
                    className="group flex items-center gap-4 rounded-[18px] px-4 py-3.5 transition-colors hover:bg-[#22252c]"
                  >
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-[#2a2e36] text-[18px] font-bold" aria-hidden="true">
                      {task.service.charAt(0).toUpperCase()}
                    </span>
                    <span className="min-w-0 flex-1 leading-snug">
                      <span className="block truncate text-[17px] font-semibold tracking-[-0.015em]">{task.service}</span>
                      <span className="text-zinc-500">{when(task.createdAt)}</span>
                    </span>
                    <span className={WORDS[task.status].tone}>{WORDS[task.status].label}</span>
                    <ArrowRight size={18} className="hidden text-zinc-500 transition-transform group-hover:translate-x-1 sm:block" aria-hidden="true" />
                  </Link>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        </Glow>
      )}
    </div>
  );
}
