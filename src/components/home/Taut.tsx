"use client";

// The thread at the end, pulled tight. It twangs when it comes into view, and a
// pointer can pluck it.

import { useEffect, useRef } from "react";
import s from "./home.module.css";

const REACH = 64;

export function Taut() {
  const box = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const line = useRef<SVGPathElement>(null);

  useEffect(() => {
    const el = box.current;
    const path = line.current;
    if (!el || !path || !svg.current) return;

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = 1;
    let at = 0;
    let pull = 0;
    let released = 0;
    let held = false;
    let raf = 0;

    const paint = (bend: number) => {
      path.setAttribute("d", `M0 ${REACH}Q${at} ${REACH + bend * 2} ${width} ${REACH}`);
    };
    const ring = (now: number) => {
      const t = (now - released) / 1000;
      const bend = pull * Math.exp(-3.2 * t) * Math.cos(t * 34);
      if (t > 1.7) {
        raf = 0;
        paint(0);
        return;
      }
      paint(bend);
      raf = requestAnimationFrame(ring);
    };
    const release = () => {
      if (!held) return;
      held = false;
      released = performance.now();
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(ring);
    };
    const pluck = (x: number, by: number) => {
      at = x;
      pull = by;
      held = true;
      release();
    };

    let before: number | null = null;
    const move = (event: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const y = event.clientY - r.top - REACH;
      const crossed = before !== null && Math.sign(before) !== Math.sign(y);
      before = y;
      if (!held && !crossed) return;
      if (Math.abs(y) > REACH * 0.72) return release();
      held = true;
      cancelAnimationFrame(raf);
      at = event.clientX - r.left;
      pull = y;
      paint(y);
    };
    const leave = () => {
      before = null;
      release();
    };

    const measure = () => {
      width = el.clientWidth;
      at = width / 2;
      svg.current?.setAttribute("viewBox", `0 0 ${width} ${REACH * 2}`);
      if (!held && !raf) paint(0);
    };
    measure();
    const resize = new ResizeObserver(measure);
    resize.observe(el);
    if (still) return () => resize.disconnect();

    const seen = new IntersectionObserver(([entry]) => entry.isIntersecting && pluck(width * 0.3, 26), {
      rootMargin: "0px 0px -36% 0px",
    });
    seen.observe(el);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(raf);
      resize.disconnect();
      seen.disconnect();
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <div ref={box} className={s.taut} aria-hidden="true">
      <svg ref={svg} preserveAspectRatio="none">
        <defs>
          <linearGradient id="taut-colour" x1="0" x2="100%" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#ff4f6e" />
            <stop offset="0.3" stopColor="#ff8c42" />
            <stop offset="0.62" stopColor="#ffd54a" />
            <stop offset="1" stopColor="#fff4cd" />
          </linearGradient>
        </defs>
        <path ref={line} d={`M0 ${REACH}H4000`} stroke="url(#taut-colour)" />
      </svg>
    </div>
  );
}
