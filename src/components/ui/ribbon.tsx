"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "./use-reduced-motion";

const THREADS = 180;
const STEPS = 90;

/** Edge to edge across the ribbon: ink, rose, orange, cream. */
const COLOURS = [
  [38, 10, 20],
  [226, 32, 84],
  [255, 92, 60],
  [255, 176, 60],
  [255, 250, 232],
];

function colourAt(at: number): string {
  const x = at * (COLOURS.length - 1);
  const i = Math.min(COLOURS.length - 2, Math.floor(x));
  const mix = COLOURS[i].map((c, k) => Math.round(c + (COLOURS[i + 1][k] - c) * (x - i)));
  return `rgb(${mix.join(" ")})`;
}

/**
 * A ribbon of fine threads, twisted at one end and smooth at the other.
 * `calm` untwists it, from 0 to 1. `done` pulls it into one straight line.
 */
export function Ribbon({
  className,
  calm,
  busy,
  done,
}: {
  className?: string;
  calm: number;
  busy: boolean;
  done: boolean;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const still = useReducedMotion();
  const wanted = useRef({ calm, busy, done });
  const redraw = useRef<() => void>(() => {});

  useEffect(() => {
    wanted.current = { calm, busy, done };
    redraw.current();
  }, [calm, busy, done]);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const now = { calm: wanted.current.calm, pull: 0, speed: 1 };
    let width = 0;
    let height = 0;
    let time = 2.2;
    let last = 0;
    let frame = 0;

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      const twist = 5.6 * (1 - now.calm * 0.8);
      // A short, wide panel (phones) has its headline closer, so the ribbon rides higher.
      const short = width > height;
      const start = short ? 0.4 : 0.52;
      const spread = Math.min(height * (short ? 0.17 : 0.2), width * 0.3) * (1 - now.pull * 0.985);
      const loose = 1 - now.pull;
      ctx.lineWidth = Math.max(0.9, Math.min(1.5, (spread * 1.5) / THREADS));
      for (let i = 0; i < THREADS; i++) {
        const v = (i / (THREADS - 1)) * 2 - 1;
        ctx.beginPath();
        for (let k = 0; k <= STEPS; k++) {
          const t = k / STEPS;
          const rest = (1 - t) * loose;
          const turn = twist * rest * rest + 0.5 * Math.sin(time * 0.5 + t * 2.4) * loose + v * 0.55 * rest;
          const middle = start - (start - 0.23) * t * loose - (start - 0.36) * now.pull + 0.075 * Math.sin(t * 4.6 + time * 0.36) * loose;
          const ripple = 0.022 * Math.sin(v * 4 + t * 7 - time * 0.7) * rest;
          const x = (t * 1.12 - 0.06) * width;
          const y = (middle + ripple) * height + v * spread * (0.72 + 0.5 * t) * Math.cos(turn);
          if (k) ctx.lineTo(x, y);
          else ctx.moveTo(x, y);
        }
        ctx.strokeStyle = colourAt((v + 1) / 2);
        ctx.stroke();
      }
    };

    const jump = () => {
      const w = wanted.current;
      now.calm = w.calm;
      now.pull = w.done ? 1 : 0;
      draw();
    };

    const tick = (stamp: number) => {
      const step = Math.min(0.05, (stamp - last) / 1000);
      last = stamp;
      const w = wanted.current;
      const ease = (rate: number) => 1 - Math.exp(-step * rate);
      now.calm += (w.calm - now.calm) * ease(4);
      now.pull += ((w.done ? 1 : 0) - now.pull) * ease(7);
      now.speed += ((w.busy ? 4.5 : 1) - now.speed) * ease(4);
      time += step * now.speed;
      draw();
      frame = requestAnimationFrame(tick);
    };

    const resize = new ResizeObserver(() => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    });
    resize.observe(canvas);

    // Asleep while it is off screen.
    const seen = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry.isIntersecting) frame = requestAnimationFrame((stamp) => tick((last = stamp)));
    });
    if (still) redraw.current = jump;
    else seen.observe(canvas);

    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      seen.disconnect();
      redraw.current = () => {};
    };
  }, [still]);

  return <canvas ref={ref} className={className} aria-hidden="true" />;
}
