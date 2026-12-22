"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { PATTERN_LABELS } from "@/lib/constants";
import type { PatternType } from "@/lib/types";
import type { Overview } from "@/lib/services/overviewService";
import s from "./dashboard.module.css";

const SPRING = { type: "spring", stiffness: 150, damping: 21 } as const;

const dateOf = (day: string, style: Intl.DateTimeFormatOptions) =>
  new Date(`${day}T12:00:00`).toLocaleDateString(undefined, style);

/** Agent steps on each of the last 14 days. One series, so the title names it. */
export function DayColumns({ days }: { days: Overview["days"] }) {
  const [at, setAt] = useState<number | null>(null);
  const top = Math.max(...days.map((d) => d.steps), 1);

  return (
    <div className={s.columns} onPointerLeave={() => setAt(null)}>
      <div className={s.plot} aria-hidden="true">
        {days.map((d, i) => (
          <div key={d.date} className={s.slot} data-on={at === i} onPointerEnter={() => setAt(i)}>
            {d.steps > 0 ? (
              <motion.span
                className={s.column}
                style={{ height: `${Math.max(4, (d.steps / top) * 100)}%` }}
                initial={{ scaleY: 0 }}
                animate={{ scaleY: 1 }}
                transition={{ ...SPRING, delay: i * 0.035 }}
              />
            ) : (
              <span className={s.none} />
            )}
            {at === i && (
              <span className={s.tip} data-edge={i < 2 ? "start" : i > days.length - 3 ? "end" : undefined}>
                <strong>{d.steps}</strong> {d.steps === 1 ? "step" : "steps"}
                <em>{dateOf(d.date, { weekday: "short", day: "numeric", month: "short" })}</em>
              </span>
            )}
          </div>
        ))}
      </div>
      <div className={s.axis} aria-hidden="true">
        <span>{dateOf(days[0].date, { day: "numeric", month: "short" })}</span>
        <span>Today</span>
      </div>
      <table className="sr-only">
        <caption>Agent steps per day</caption>
        <tbody>
          {days.map((d) => (
            <tr key={d.date}>
              <th scope="row">{dateOf(d.date, { day: "numeric", month: "long" })}</th>
              <td>{d.steps}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const SHOWN = 5;

/** Stored with underscores in some places and hyphens in others. */
function trapName(type: string): string {
  const name = PATTERN_LABELS[type.replaceAll("_", "-") as PatternType] ?? type.replaceAll("_", " ");
  return name.charAt(0).toUpperCase() + name.slice(1).toLowerCase();
}

/** How often each trick turned up, most common first. */
export function TrapBars({ byType }: { byType: Overview["traps"]["byType"] }) {
  const rest = byType.slice(SHOWN).reduce((sum, t) => sum + t.count, 0);
  const rows = [
    ...byType.slice(0, SHOWN).map((t) => ({ name: trapName(t.type), count: t.count })),
    ...(rest ? [{ name: "Others", count: rest }] : []),
  ];
  const top = Math.max(...rows.map((r) => r.count), 1);

  return (
    <ul className={s.bars}>
      {rows.map((row, i) => (
        <li key={row.name}>
          <span>{row.name}</span>
          <span>{row.count}</span>
          <motion.i
            aria-hidden="true"
            style={{ width: `${(row.count / top) * 100}%` }}
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ ...SPRING, delay: 0.1 + i * 0.07 }}
          />
        </li>
      ))}
    </ul>
  );
}
