"use client";

// Ties a box to the scrollbar. While the box travels from `from` to `to` (as
// fractions of the window height, measured at its top edge) `--p` goes 0 to 1, and
// the stylesheet does the rest. With `pin`, `--p` follows a tall box scrolling past.
//
// `--p` is never set without scripts or with reduced motion. Every rule reads it as
// var(--p, 1), so the finished state is the default.

import { useEffect, useRef } from "react";

type Watcher = { el: HTMLElement; from: number; to: number; pin: boolean; shown: number };

const watchers = new Set<Watcher>();
let raf = 0;
let last = 0;

function goal({ el, from, to, pin }: Watcher) {
  const rect = el.getBoundingClientRect();
  const view = window.innerHeight;
  const p = pin ? -rect.top / Math.max(1, rect.height - view) : (from * view - rect.top) / ((from - to) * view);
  return Math.min(1, Math.max(0, p));
}

function tick(now: number) {
  const ease = 1 - Math.exp(-Math.min(now - (last || now - 16), 50) / 90);
  last = now;
  let moving = false;
  // Read every position first, then write, so the browser lays out once.
  const goals = [...watchers].map((w) => [w, goal(w)] as const);
  for (const [w, target] of goals) {
    if (w.shown === target) continue;
    const gap = target - w.shown;
    w.shown = w.shown < 0 || Math.abs(gap) < 0.001 ? target : w.shown + gap * ease;
    if (w.shown !== target) moving = true;
    w.el.style.setProperty("--p", w.shown.toFixed(4));
  }
  raf = moving ? requestAnimationFrame(tick) : 0;
  if (!raf) last = 0;
}

function wake() {
  if (!raf) raf = requestAnimationFrame(tick);
}

export function Scrub({
  children,
  className,
  from = 0.95,
  to = 0.4,
  pin = false,
}: {
  children: React.ReactNode;
  className?: string;
  from?: number;
  to?: number;
  pin?: boolean;
}) {
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = box.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const watcher: Watcher = { el, from, to, pin, shown: -1 };
    if (!watchers.size) {
      window.addEventListener("scroll", wake, { passive: true });
      window.addEventListener("resize", wake);
    }
    watchers.add(watcher);
    wake();
    return () => {
      watchers.delete(watcher);
      el.style.removeProperty("--p");
      if (!watchers.size) {
        window.removeEventListener("scroll", wake);
        window.removeEventListener("resize", wake);
      }
    };
  }, [from, to, pin]);

  return (
    <div ref={box} className={className}>
      {children}
    </div>
  );
}
