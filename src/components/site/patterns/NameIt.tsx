"use client";

// Five lines, three names each. Practice for spotting them without us.

import { useState } from "react";
import s from "@/components/home/home.module.css";
import { PATTERNS } from "./data";
import p from "./patterns.module.css";

const ROUNDS = [
  { line: "No, I prefer paying full price.", names: ["Nagging", "Confirmshaming", "Scarcity"], answer: "Confirmshaming" },
  { line: "7 people have this in their basket right now.", names: ["Social proof", "Obstruction", "Drip pricing"], answer: "Social proof" },
  { line: "We added gift wrapping for you. ₹99.", names: ["False urgency", "Disguised ads", "Sneaking"], answer: "Sneaking" },
  { line: "To leave, please write to our head office.", names: ["Bait and switch", "Roach motel", "Sneaking"], answer: "Roach motel" },
  { line: "Free for 7 days, then ₹999 a month until you stop it.", names: ["Forced continuity", "Confirmshaming", "Privacy zuckering"], answer: "Forced continuity" },
];

export function NameIt() {
  const [round, setRound] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const over = round === ROUNDS.length;
  const now = ROUNDS[Math.min(round, ROUNDS.length - 1)];

  const pick = (name: string) => {
    if (picked) return;
    setPicked(name);
    if (name === now.answer) setScore(score + 1);
  };
  const next = () => {
    setRound(over ? 0 : round + 1);
    setPicked(null);
    if (over) setScore(0);
  };

  return (
    <div className={p.quiz}>
      <div className={p.quizPage}>
        {over ? (
          <p className={p.quizLine}>
            {score} out of {ROUNDS.length}.
          </p>
        ) : (
          <p key={round} className={p.quizLine}>
            {picked ? <mark className={s.sweep}>{now.line}</mark> : now.line}
          </p>
        )}
        <p className={p.quizCount}>
          {over
            ? score === ROUNDS.length
              ? "Nobody is rushing you into anything."
              : "The library above has the ones you missed."
            : `Line ${round + 1} of ${ROUNDS.length}`}
        </p>
      </div>

      <div className={p.quizSide}>
        {!over && (
          <ul>
            {now.names.map((name) => (
              <li key={name}>
                <button
                  type="button"
                  onClick={() => pick(name)}
                  aria-disabled={picked !== null}
                  data-mark={picked === null ? undefined : name === now.answer ? "right" : name === picked ? "wrong" : "rest"}
                >
                  {name}
                </button>
              </li>
            ))}
          </ul>
        )}
        <div className={p.quizWhy} role="status">
          {picked && !over && (
            <p>
              {picked === now.answer ? "Yes. " : `It is ${now.answer.toLowerCase()}. `}
              {PATTERNS.find((pattern) => pattern.name === now.answer)?.copy}
            </p>
          )}
        </div>
        {(picked || over) && (
          <button type="button" className={s.gateYes} onClick={next}>
            {over ? "Go again" : round === ROUNDS.length - 1 ? "See your score" : "Next line"}
          </button>
        )}
      </div>
    </div>
  );
}
