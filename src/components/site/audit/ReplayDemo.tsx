"use client";

import { useState } from "react";
import { Check, Lock, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";
import a from "./audit.module.css";

const STEPS = [
  {
    time: "14:02:11",
    actor: "perception",
    title: "The page is read",
    detail:
      "The agent captures the visible account page, the billing link, and the cancellation route. It does not touch the form yet.",
    state: [
      "url      streamflow.example.com/account",
      "heading  Your plan",
      "action   Cancel membership (link)",
      "status   ready",
    ],
  },
  {
    time: "14:02:13",
    actor: "detection",
    title: "A retention trap is found",
    detail:
      "The page contains a pre-checked “keep my benefits” box on the cancellation form. The finding keeps the label and the DOM path.",
    state: [
      "pattern  sneaking / default",
      "evidence input[name=keep_benefits] checked=true",
      "severity medium",
      "rule     DEFAULT-02",
    ],
  },
  {
    time: "14:02:15",
    actor: "planning",
    title: "The next action is chosen",
    detail:
      "The plan is to uncheck the default, open the cancellation route, and stop before the final submit. The goal is cancel, not inspect.",
    state: [
      "goal     cancel",
      "step     3 of 6",
      "action   click  “Cancel membership”",
      "budget   4 actions remaining",
    ],
  },
  {
    time: "14:02:21",
    actor: "human",
    title: "The run freezes",
    detail:
      "The final confirmation is prepared but not submitted. The approval gate opens with the exact action and the consequence.",
    state: [
      "state    awaiting_approval",
      "action   submit cancellation form",
      "effect   plan ends 4 Jan 2027",
      "approved false",
    ],
  },
  {
    time: "14:03:02",
    actor: "human",
    title: "You approve",
    detail:
      "One approval authorizes one action. The server validates the approval, then the agent submits the form and reads the result.",
    state: [
      "approved true",
      "approval 8f3c…a91",
      "action   submit cancellation form",
      "status   executing",
    ],
  },
  {
    time: "14:03:09",
    actor: "verification",
    title: "The outcome is proven",
    detail:
      "The confirmation page is detected, a screenshot is captured, and the proof is written to private storage with a seven-day expiry.",
    state: [
      "page_state confirmation",
      "proof     01J8…QK4",
      "bucket    agent-proofs (private)",
      "expires   in 7 days",
    ],
  },
];

export function ReplayDemo() {
  const [active, setActive] = useState(0);
  const step = STEPS[active];
  const last = active === STEPS.length - 1;

  return (
    <div className={a.replay}>
      <div className={a.replayRail} role="tablist" aria-label="Run steps">
        <p className={a.replayRailLabel}>Run 01J8 · replay</p>
        {STEPS.map((item, index) => (
          <button
            key={item.time}
            type="button"
            role="tab"
            aria-selected={active === index}
            onClick={() => setActive(index)}
            className={cn(a.replayStep, active === index && a.replayStepActive)}
          >
            <span className={a.replayStepNum}>
              {index < active ? <Check size={9} strokeWidth={3} aria-hidden="true" /> : index + 1}
            </span>
            {item.actor}
            <span className={a.replayStepTime}>{item.time}</span>
          </button>
        ))}
      </div>

      <div className={a.replayMain}>
        <div className={a.replayTop}>
          <span className={a.replayActor}>
            {step.actor} {active === 3 ? "· gate" : ""}
          </span>
          <span className={a.replayTime}>{step.time}</span>
        </div>
        <p className={a.replayTitle}>{step.title}</p>
        <p className={a.replayDetail}>{step.detail}</p>

        <div className={a.replayState}>
          <div className={a.replayStateHead}>
            <span>state at this step</span>
            <span>{active === 3 ? <Lock size={9} aria-hidden="true" /> : "json"}</span>
          </div>
          <div className={a.replayStateBody}>
            {step.state.map((line) => (
              <div key={line}>{line}</div>
            ))}
          </div>
        </div>

        <p className={a.replayHint}>
          {last
            ? "End of run. The proof is retained for seven days, then deleted by the retention job."
            : "Select a step to inspect the recorded state. Replay reads the log; it never re-runs the action."}
          {last ? (
            <button
              type="button"
              onClick={() => setActive(0)}
              className="ml-2 inline-flex items-center gap-1 text-[var(--amber)]"
            >
              <RotateCcw size={9} aria-hidden="true" />
              Restart
            </button>
          ) : null}
        </p>
      </div>
    </div>
  );
}
