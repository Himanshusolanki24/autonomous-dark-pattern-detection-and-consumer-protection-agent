"use client";

import { api } from "@/lib/api";

export type RunStatus = "pending" | "running" | "approval_required" | "completed" | "failed" | "cancelled";

export interface OverviewRun {
  id: string;
  name: string;
  kind: "cancel" | "inspect";
  status: RunStatus;
  startedAt: string;
  traps: number;
}

export interface Overview {
  name: string | null;
  runs: OverviewRun[];
  traps: { total: number; byType: { type: string; count: number }[] };
  days: { date: string; steps: number }[];
  extensionConnected: boolean;
}

export function fetchOverview(): Promise<Overview> {
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  return api.get<Overview>(`/api/overview?tz=${encodeURIComponent(zone)}`);
}
