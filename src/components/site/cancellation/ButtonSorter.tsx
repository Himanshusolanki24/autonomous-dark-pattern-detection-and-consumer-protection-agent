"use client";

// The extension's own planner (extension/lib/planner.js), sorting button labels in
// the visitor's browser. Whatever is typed is sorted by the same code.

import { useState } from "react";
import { nextClick } from "../../../../extension/lib/planner.js";
import c from "./cancellation.module.css";

type Lane = "go" | "ask" | "leave";
type Kind = "link" | "button";

function sort(label: string, kind: Kind): Lane {
  const page = { path: "/", risky: false, items: [{ i: 0, label, kind, sameSite: true }] };
  // Asked twice: before a cancel button has been followed, and after.
  const choice = nextClick(page, [], true) ?? nextClick(page, [], false);
  return !choice ? "leave" : choice.ask ? "ask" : "go";
}

const LABELS: [string, Kind][] = [
  ["Manage membership", "link"],
  ["Cancel subscription", "link"],
  ["No thanks", "button"],
  ["Skip", "button"],
  ["Yes, cancel my subscription", "button"],
  ["Turn off auto-renew", "button"],
  ["End my membership", "button"],
  ["Keep my benefits", "button"],
  ["Pause for a month", "button"],
  ["Claim 50% off", "button"],
  ["Upgrade and save", "button"],
  ["Don’t cancel", "button"],
];

const LANES: { lane: Lane; title: string; copy: string }[] = [
  { lane: "go", title: "Clicks it", copy: "Moves you closer, and ends nothing by itself." },
  { lane: "ask", title: "Stops and asks you", copy: "Could end your subscription." },
  { lane: "leave", title: "Leaves it alone", copy: "Keeps you, sells to you, or has nothing to do with leaving." },
];

const SORTED = LABELS.map(([label, kind]) => ({ label, lane: sort(label, kind) }));

export function ButtonSorter() {
  const [typed, setTyped] = useState("");
  const label = typed.replace(/\s+/g, " ").trim();
  const lane = label ? sort(label, "button") : null;

  return (
    <div className={c.sorter}>
      <label className={c.field}>
        <span>Type what a button says</span>
        <input
          value={typed}
          onChange={(e) => setTyped(e.target.value)}
          maxLength={60}
          autoComplete="off"
          placeholder="No thanks, cancel my plan"
        />
      </label>
      <p className={c.verdict} role="status">
        {lane ? `“${label}”: ${LANES.find((l) => l.lane === lane)?.title.toLowerCase()}.` : ""}
      </p>
      <div className={c.lanes}>
        {LANES.map((item) => (
          <div key={item.lane} data-lane={item.lane}>
            <h3>{item.title}</h3>
            <p>{item.copy}</p>
            <ul>
              {lane === item.lane && (
                <li key={label} data-yours>
                  {label}
                </li>
              )}
              {SORTED.filter((l) => l.lane === item.lane).map((l) => (
                <li key={l.label}>{l.label}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
