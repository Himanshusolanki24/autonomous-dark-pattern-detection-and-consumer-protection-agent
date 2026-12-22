"use client";

// Two things the extension marks from how the page is built, with no wording to go
// on: a box that is ticked for you, and a timer. Both can be taken away here.

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import s from "@/components/home/home.module.css";
import d from "./detection.module.css";

const START = 9 * 60 + 58;
const two = (n: number) => String(n).padStart(2, "0");

export function Wordless() {
  const [ticked, setTicked] = useState(true);
  const [timer, setTimer] = useState(true);
  const [left, setLeft] = useState(START);

  useEffect(() => {
    if (!timer) return;
    const id = setInterval(() => setLeft((n) => (n > 0 ? n - 1 : START)), 1000);
    return () => clearInterval(id);
  }, [timer]);

  const found = Number(ticked) + Number(timer);

  return (
    <div className={s.scan}>
      <div className={s.scanGrid}>
        <div className={d.checkout}>
          <p className={s.shopName}>Northline Supply</p>
          {timer ? (
            <p className={d.clock}>
              <span className={d.boxed} role="img" aria-label="A countdown timer">
                <b>{two(Math.floor(left / 60))}</b>:<b>{two(left % 60)}</b>
              </span>
            </p>
          ) : (
            <p className={cn(d.clock, d.clockOff)}>No timer</p>
          )}
          <label className={cn(d.tick, ticked && d.boxed)}>
            <input type="checkbox" checked={ticked} onChange={(e) => setTicked(e.target.checked)} />
            Send me offers from selected partners
          </label>
          <div className={d.controls}>
            <button type="button" onClick={() => setTimer(!timer)}>
              {timer ? "Take the timer away" : "Put the timer back"}
            </button>
            <button type="button" onClick={() => setTicked(!ticked)}>
              {ticked ? "Untick the box" : "Tick the box for me"}
            </button>
          </div>
        </div>

        <div className={s.findings} aria-live="polite">
          <p className={s.findingsTitle}>
            {found === 0 ? "Nothing to report" : `${found} ${found === 1 ? "trick" : "tricks"}, no words needed`}
          </p>
          {found ? (
            <ul>
              {timer && (
                <li className={s.result}>
                  <span>Countdown timer</span>
                  <span className={s.quiet}>A clock is pressure, even when nothing beside it says hurry.</span>
                </li>
              )}
              {ticked && (
                <li className={s.result}>
                  <span>Pre-checked consent</span>
                  <span className={s.quiet}>The page said yes for you. Doing nothing should not count as agreeing.</span>
                </li>
              )}
            </ul>
          ) : (
            <p className={cn(s.findingsOff, d.off)}>An empty box is a real question. This page now waits for your answer.</p>
          )}
        </div>
      </div>
    </div>
  );
}
