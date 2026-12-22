"use client";

// =============================================================================
// The thread: a bundle of strands that enters the hero, knots itself up, and
// leaves as one line that lands on the approval card. `solved` pulls the knot
// straight and sends a pulse of light down it. Strands lean away from the
// pointer. Position is read from two elements, so CSS decides the layout.
// =============================================================================

import { useEffect, useRef, type RefObject } from "react";
import s from "./home.module.css";

const STRANDS = 84;
const POINTS = 150;
const BANDS = 15;
const GROUP = 12;
const FRAME_MS = 1000 / 40;

// Trap end to exit end.
const STOPS: [number, [number, number, number]][] = [
  [0, [138, 38, 92]],
  [0.26, [255, 79, 110]],
  [0.48, [255, 140, 66]],
  [0.7, [255, 213, 74]],
  [1, [255, 244, 205]],
];

function colourAt(u: number) {
  for (let i = 1; i < STOPS.length; i++) {
    const [b, cb] = STOPS[i];
    const [a, ca] = STOPS[i - 1];
    if (u <= b) {
      const k = (u - a) / (b - a);
      return ca.map((v, j) => Math.round(v + (cb[j] - v) * k)).join(",");
    }
  }
  return STOPS[STOPS.length - 1][1].join(",");
}

// Small deterministic generator: the knot looks the same on every load.
function seeded(seed: number) {
  let n = seed;
  return () => {
    n = (n * 16807) % 2147483647;
    return n / 2147483647;
  };
}

const rand = seeded(20231130);
const STRAND = Array.from({ length: STRANDS }, (_, i) => ({
  lane: i / (STRANDS - 1) - 0.5,
  radius: 0.34 + rand() * 0.72,
  squash: 0.55 + rand() * 0.5,
  turns: 3.4 + rand() * 2.6,
  phase: rand() * 0.32 + (i % 3) * 0.33,
  skew: rand() * Math.PI,
  drift: (rand() - 0.5) * 0.16,
}));

const smooth = (a: number, b: number, x: number) => {
  const k = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return k * k * (3 - 2 * k);
};

const bezier = (a: number, b: number, c: number, d: number, k: number) => {
  const m = 1 - k;
  return m * m * m * a + 3 * m * m * k * b + 3 * m * k * k * c + k * k * k * d;
};

type Push = { x: number; y: number; force: number };

type Geometry = { w: number; h: number; kx: number; ky: number; r: number; ex: number; ey: number };

// `shown` is how much of the thread has arrived (0 to 1); `pulse` is where the
// light is along it, or a negative number for none.
function draw(
  ctx: CanvasRenderingContext2D,
  g: Geometry,
  knot: number,
  time: number,
  push: Push,
  shown: number,
  pulse: number
) {
  const reach = g.r * 0.85;
  ctx.clearRect(0, 0, g.w, g.h);
  ctx.globalCompositeOperation = "lighter";
  ctx.lineJoin = "round";

  // Once solved, the bundle bends gently instead of doubling back.
  const bend = 0.3 + 0.6 * knot;

  const paths = STRAND.map((st) => {
    const pts = new Float32Array(POINTS * 2);
    for (let i = 0; i < POINTS; i++) {
      const u = i / (POINTS - 1);
      let x: number;
      let y: number;
      if (u < 0.45) {
        const k = u / 0.45;
        x = bezier(g.w + 60, g.kx + g.r * 1.9, g.kx + g.r * bend, g.kx, k);
        y = bezier(-40, g.ky - g.r * 1.2, g.ky - g.r * bend * 0.55, g.ky, k);
      } else {
        const k = (u - 0.45) / 0.55;
        x = bezier(g.kx, g.kx - g.r * bend, g.ex, g.ex, k);
        y = bezier(g.ky, g.ky + g.r * bend * 0.55, g.ey - (g.ey - g.ky) * 0.55, g.ey, k);
      }
      const fan = (1 - smooth(0.5, 0.86, u)) * (0.35 + 0.65 * (1 - u));
      x += st.lane * g.r * 0.95 * fan;
      y += st.lane * g.r * -0.5 * fan;

      const env = Math.exp(-(((u - 0.43) / 0.165) ** 2)) * knot;
      const a = Math.PI * 2 * (u * st.turns + st.phase) + time * st.drift;
      x += Math.cos(a) * g.r * st.radius * env;
      y += Math.sin(a + st.skew * 0.5) * g.r * st.radius * st.squash * env;

      if (push.force > 0.01) {
        const dx = x - push.x;
        const dy = y - push.y;
        const far = Math.hypot(dx, dy) || 1;
        if (far < reach) {
          // Nothing moves at the card, so the thread never comes off it.
          const shove = (1 - far / reach) ** 2 * reach * 0.55 * push.force * (1 - smooth(0.7, 0.95, u));
          x += (dx / far) * shove;
          y += (dy / far) * shove;
        }
      }

      pts[i * 2] = x;
      pts[i * 2 + 1] = y;
    }
    return pts;
  });

  const per = (POINTS - 1) / BANDS;
  for (let b = 0; b < BANDS; b++) {
    const from = Math.round(b * per);
    const to = Math.min(Math.round((b + 1) * per), Math.floor(shown * (POINTS - 1)));
    if (to <= from) break;
    const u = (b + 0.5) / BANDS;
    const rgb = colourAt(u);
    // Strands pile up near the exit, so each one gets fainter there.
    const light = pulse < 0 ? 0 : Math.exp(-(((u - pulse) / 0.09) ** 2));
    const alpha = Math.min(1, 0.42 - 0.2 * smooth(0.6, 1, u) + light * 0.55);
    for (let start = 0; start < STRANDS; start += GROUP) {
      ctx.beginPath();
      for (let n = start; n < Math.min(start + GROUP, STRANDS); n++) {
        const pts = paths[n];
        ctx.moveTo(pts[from * 2], pts[from * 2 + 1]);
        for (let i = from + 1; i <= to; i++) ctx.lineTo(pts[i * 2], pts[i * 2 + 1]);
      }
      ctx.strokeStyle = `rgba(${rgb},${alpha})`;
      ctx.lineWidth = 0.9;
      ctx.stroke();
      if (start % (GROUP * 2) === 0) {
        ctx.strokeStyle = `rgba(${rgb},${0.028 + light * 0.1})`;
        ctx.lineWidth = 9;
        ctx.stroke();
      }
    }
  }
}

export function Thread({
  frame,
  knot,
  end,
  solved,
  knotted = solved ? 0 : 1,
}: {
  frame: RefObject<HTMLElement | null>;
  knot: RefObject<HTMLElement | null>;
  end: RefObject<HTMLElement | null>;
  solved: boolean;
  /** How tangled it is, 1 to 0, for a knot that comes loose in stages. */
  knotted?: number;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const target = useRef(knotted);
  const solvedAt = useRef(-1);
  const wake = useRef<() => void>(() => {});

  useEffect(() => {
    // Every bit of slack sends light down the thread.
    solvedAt.current = solved || knotted < target.current ? performance.now() : -1;
    target.current = knotted;
    wake.current();
  }, [solved, knotted]);

  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext("2d");
    if (!el || !ctx) return;

    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    let geometry: Geometry | null = null;
    let amount = target.current;
    let raf = 0;
    let last = 0;
    let visible = true;
    let born = 0;
    const push: Push = { x: 0, y: 0, force: 0 };
    let pushing = 0;

    const measure = () => {
      if (!frame.current || !knot.current || !end.current) return;
      const f = frame.current.getBoundingClientRect();
      const k = knot.current.getBoundingClientRect();
      const e = end.current.getBoundingClientRect();
      const w = f.width;
      const h = Math.max(1, e.top - f.top + 1);
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      el.width = Math.round(w * dpr);
      el.height = Math.round(h * dpr);
      el.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      geometry = {
        w,
        h,
        kx: k.left - f.left + k.width / 2,
        ky: k.top - f.top + k.height / 2,
        r: Math.min(k.width, k.height) * 0.46,
        ex: e.left - f.left + e.width / 2,
        ey: h,
      };
    };

    const tick = (now: number) => {
      raf = 0;
      if (!geometry || !visible) return;
      if (still.matches) {
        amount = target.current;
        draw(ctx, geometry, amount, 0, push, 1, -1);
        return;
      }
      if (now - last >= FRAME_MS) {
        const step = Math.min(now - last, 60);
        last = now;
        amount += (target.current - amount) * (1 - Math.exp(-step / 420));
        push.force += (pushing - push.force) * (1 - Math.exp(-step / 180));
        born ||= now;
        const shown = 1 - (1 - Math.min(1, (now - born) / 1700)) ** 3;
        const since = solvedAt.current < 0 ? -1 : (now - solvedAt.current) / 1500;
        draw(ctx, geometry, amount, now / 1000, push, shown, since > 1.2 ? -1 : since);
      }
      raf = requestAnimationFrame(tick);
    };
    const start = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    wake.current = start;

    measure();
    start();

    const host = frame.current;
    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || !host) return;
      const r = host.getBoundingClientRect();
      push.x = event.clientX - r.left;
      push.y = event.clientY - r.top;
      pushing = 1;
    };
    const leave = () => {
      pushing = 0;
    };
    host?.addEventListener("pointermove", move);
    host?.addEventListener("pointerleave", leave);

    const resize = new ResizeObserver(() => {
      measure();
      start();
    });
    if (frame.current) resize.observe(frame.current);
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
    });
    seen.observe(el);

    return () => {
      cancelAnimationFrame(raf);
      resize.disconnect();
      seen.disconnect();
      host?.removeEventListener("pointermove", move);
      host?.removeEventListener("pointerleave", leave);
      wake.current = () => {};
    };
  }, [frame, knot, end]);

  return <canvas ref={canvas} className={s.thread} aria-hidden="true" />;
}
