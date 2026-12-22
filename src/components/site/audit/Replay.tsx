"use client";

// The hero: a printed record of one run on the StreamVault practice site. Each line
// is a button. The messages are the ones the agent writes (src/server/agent).

import { useState } from "react";
import { cn } from "@/lib/utils";
import s from "@/components/home/home.module.css";
import a from "./audit.module.css";

const LINES = [
  { time: "0:00", event: "Opened the account page", who: "Agent", note: "Perceived StreamVault — Account & Membership", why: "Which page it was on, in case you ask later how it got there." },
  { time: "0:02", event: "Found the tricks", who: "Agent", note: "Found 3 dark pattern(s)", why: "Each finding is kept with the words that gave it away." },
  { time: "0:04", event: "Pressed “Cancel subscription”", who: "Agent", note: "Step 1: click “Cancel subscription”", why: "Every click is numbered and names the button it pressed." },
  { time: "0:06", event: "Reached the last page", who: "Agent", note: "Perceived StreamVault — Confirm cancellation", why: "The page is read again after every click. Nothing is assumed." },
  { time: "0:08", event: "Stopped and asked", who: "Agent", note: "Approval required before: “Yes, cancel my subscription”", why: "The question you were asked, with the exact button in it." },
  { time: "0:41", event: "Said yes", who: "You", note: "Approved — final action is authorized", why: "Your answer and the time you gave it. Only you can add this line." },
  { time: "0:42", event: "Pressed the last button", who: "Agent", note: "Step 2: click “Yes, cancel my subscription”", why: "One yes, one click. This is that click." },
  { time: "0:45", event: "Checked it worked", who: "Agent", note: "Outcome verified — cancellation confirmed", why: "Written only if the site itself says you are cancelled." },
];

export function Replay({ children }: { children: React.ReactNode }) {
  const [at, setAt] = useState(5);
  const line = LINES[at];

  return (
    <div className={cn(s.wrap, a.hero)}>
      <div className={a.words}>
        {children}
        <div className={a.entry} aria-live="polite">
          <p className={a.entryNote} data-you={line.who === "You" || undefined}>
            {line.note}
          </p>
          <p className={a.entryWhy}>{line.why}</p>
        </div>
      </div>

      <div className={a.slot}>
        <div className={a.receipt}>
          <p className={a.receiptTitle}>StreamVault Premium</p>
          <p className={a.receiptSub}>A practice run, start to finish</p>
          <ol>
            {LINES.map((item, i) => (
              <li key={item.time}>
                <button
                  type="button"
                  aria-pressed={i === at}
                  data-you={item.who === "You" || undefined}
                  onClick={() => setAt(i)}
                  onMouseEnter={() => setAt(i)}
                  onFocus={() => setAt(i)}
                >
                  <time>{item.time}</time>
                  <span>{item.event}</span>
                  <span>{item.who}</span>
                </button>
              </li>
            ))}
          </ol>
          <p className={a.receiptEnd}>Cancelled</p>
        </div>
      </div>
    </div>
  );
}
