"use client";

// The hero thread carries on down the page. It runs in the side margins, crosses
// over in the gap above each section, and draws itself as the visitor scrolls.

import { useEffect, useRef } from "react";
import s from "./home.module.css";

const SAMPLES = 500;

export function Trail({ children }: { children: React.ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const line = useRef<SVGPathElement>(null);
  const rail = useRef<SVGPathElement>(null);
  const head = useRef<SVGCircleElement>(null);
  const fade = useRef<SVGLinearGradientElement>(null);

  useEffect(() => {
    const root = box.current;
    const path = line.current;
    if (!root || !path || !svg.current || !rail.current || !head.current || !fade.current) return;

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dot = head.current;
    let total = 0;
    let heights: number[] = [];
    let drawn = 0;
    let raf = 0;
    let last = 0;

    const paint = () => {
      path.style.strokeDashoffset = `${total - drawn}`;
      const at = path.getPointAtLength(drawn);
      dot.setAttribute("cx", `${at.x}`);
      dot.setAttribute("cy", `${at.y}`);
    };

    // How much thread should be out: everything above 62% of the window.
    const goal = () => {
      if (still) return total;
      const y = window.innerHeight * 0.62 - root.getBoundingClientRect().top;
      let lo = 0;
      let hi = heights.length - 1;
      while (lo < hi) {
        const mid = (lo + hi + 1) >> 1;
        if (heights[mid] <= y) lo = mid;
        else hi = mid - 1;
      }
      return y <= 0 ? 0 : (lo / (heights.length - 1)) * total;
    };

    const tick = (now: number) => {
      const step = Math.min(now - (last || now), 50);
      last = now;
      const gap = goal() - drawn;
      drawn = Math.abs(gap) < 0.5 ? drawn + gap : drawn + gap * (1 - Math.exp(-step / 170));
      paint();
      if (Math.abs(gap) >= 0.5) raf = requestAnimationFrame(tick);
      else {
        raf = 0;
        last = 0;
      }
    };
    // A restored scroll position can fire "scroll" before the path is measured, and
    // Safari throws when asked for a point on an empty path.
    const start = () => {
      if (total && !raf) raf = requestAnimationFrame(tick);
    };

    const measure = () => {
      const w = root.clientWidth;
      const h = root.clientHeight;
      const sections = [...root.children].filter((el): el is HTMLElement => el.tagName === "SECTION");
      // No width means the page is hidden: there is nothing to measure.
      if (!sections.length || !w) return;
      const pad = parseFloat(getComputedStyle(sections[0]).paddingLeft);
      const margin = (w - sections[0].clientWidth) / 2 + pad;
      const sides = [margin / 2, w - margin / 2];
      const r = Math.min(36, margin * 0.45);

      let x = w * 0.5;
      let d = `M${x} 0`;
      sections.forEach((section, i) => {
        const space = parseFloat(getComputedStyle(section).paddingTop);
        const isLast = i === sections.length - 1;
        if (isLast) {
          d += `V${section.offsetTop + space}`;
          return;
        }
        const y = section.offsetTop + space * 0.45;
        const to = sides[i % 2];
        const dir = Math.sign(to - x);
        d += `V${y - r}Q${x} ${y} ${x + dir * r} ${y}H${to - dir * r}Q${to} ${y} ${to} ${y + r}`;
        x = to;
      });

      svg.current?.setAttribute("viewBox", `0 0 ${w} ${h}`);
      fade.current?.setAttribute("y2", `${h}`);
      path.setAttribute("d", d);
      rail.current?.setAttribute("d", d);
      total = path.getTotalLength();
      path.style.strokeDasharray = `${total}`;
      heights = Array.from({ length: SAMPLES + 1 }, (_, i) => path.getPointAtLength((i / SAMPLES) * total).y);
      drawn = still ? total : Math.min(drawn, total);
      paint();
      start();
    };

    const resize = new ResizeObserver(measure);
    resize.observe(root);
    window.addEventListener("scroll", start, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      resize.disconnect();
      window.removeEventListener("scroll", start);
    };
  }, []);

  return (
    <div ref={box} className={s.trail}>
      <svg ref={svg} className={s.trailArt} aria-hidden="true">
        <defs>
          <linearGradient ref={fade} id="trail-colour" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ff4f6e" />
            <stop offset="0.4" stopColor="#ff8c42" />
            <stop offset="0.75" stopColor="#ffd54a" />
            <stop offset="1" stopColor="#fff4cd" />
          </linearGradient>
        </defs>
        <path ref={rail} className={s.trailRail} />
        <path ref={line} className={s.trailLine} stroke="url(#trail-colour)" />
        <circle ref={head} className={s.trailHead} r="5" />
      </svg>
      {children}
    </div>
  );
}
