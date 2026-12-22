"use client";

// Shared footer: a bright panel at the end of a dark page, the way out. The name
// fills it, and its letters gain weight near the pointer.

import { useEffect, useRef, type CSSProperties } from "react";
import Link from "next/link";
import { ArrowUp } from "lucide-react";
import { schibsted } from "@/components/home/font";
import { cn } from "@/lib/utils";
import { EXTENSION, REPO } from "./links";
import s from "./footer.module.css";

type Item = { label: string; href: string; external?: boolean };

const COLUMNS: { title: string; links: Item[] }[] = [
  {
    title: "Product",
    links: [
      { label: "Detection", href: "/detection" },
      { label: "Cancellation", href: "/cancellation" },
      { label: "Audit trail", href: "/audit" },
      { label: "Pattern library", href: "/patterns" },
    ],
  },
  {
    title: "Use it",
    links: [
      { label: "Check some text", href: "/#try" },
      { label: "Scanner", href: "/scanner" },
      { label: "Dashboard", href: "/dashboard" },
      { label: "Pricing", href: "/pricing" },
    ],
  },
  {
    title: "Trust",
    links: [
      { label: "Safety model", href: "/security" },
      { label: "Privacy", href: "/privacy" },
      { label: "How it works", href: "/#detection" },
      { label: "Report a trap", href: "https://consumerhelpline.gov.in", external: true },
    ],
  },
];

const NAME = [..."TrapKiller"];
const REST = 600;
const HEAVY = 900;

function Wordmark() {
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = box.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const letters = [...el.children] as HTMLElement[];
    const weights = letters.map(() => REST);
    let pointer: number | null = null;
    let raf = 0;

    const tick = () => {
      raf = 0;
      const spread = el.clientWidth * 0.2;
      const centres = letters.map((letter) => {
        const r = letter.getBoundingClientRect();
        return r.left + r.width / 2;
      });
      let moving = false;
      letters.forEach((letter, i) => {
        const near = pointer === null ? 0 : Math.max(0, 1 - Math.abs(pointer - centres[i]) / spread);
        const target = REST + (HEAVY - REST) * near * near * (3 - 2 * near);
        const gap = target - weights[i];
        if (Math.abs(gap) < 1) return;
        weights[i] += gap * 0.18;
        letter.style.fontVariationSettings = `"wght" ${weights[i].toFixed(0)}`;
        moving = true;
      });
      if (moving) raf = requestAnimationFrame(tick);
    };
    const wake = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      pointer = event.clientX;
      wake();
    };
    const leave = () => {
      pointer = null;
      wake();
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <div ref={box} className={s.name} aria-hidden="true">
      {NAME.map((letter, i) => (
        <span key={i} style={{ "--i": i } as CSSProperties}>
          {letter}
        </span>
      ))}
    </div>
  );
}

export function SiteFooter() {
  const panel = useRef<HTMLDivElement>(null);

  // The panel opens out, and the letters stand up, the first time it is reached.
  useEffect(() => {
    const el = panel.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const seen = new IntersectionObserver(
      ([entry]) => {
        el.dataset.state = entry.isIntersecting ? "in" : "wait";
        if (entry.isIntersecting) seen.disconnect();
      },
      { threshold: 0.25 }
    );
    seen.observe(el);
    return () => seen.disconnect();
  }, []);

  const toTop = () => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: still ? "auto" : "smooth" });
  };

  return (
    <footer className={cn(s.footer, schibsted.variable)}>
      <div ref={panel} className={s.panel}>
        <div className={s.top}>
          <div>
            <p className={s.line}>Leave on your own terms.</p>
            <div className={s.actions}>
              <a href={EXTENSION} target="_blank" rel="noreferrer" className={s.solid}>
                Get the extension
              </a>
              <a href={REPO} target="_blank" rel="noreferrer" className={s.soft}>
                Source on GitHub
              </a>
            </div>
          </div>

          <nav className={s.columns} aria-label="Footer">
            {COLUMNS.map((column) => (
              <div key={column.title}>
                <p className={s.title}>{column.title}</p>
                <ul>
                  {column.links.map((item) => (
                    <li key={item.href}>
                      {item.external ? (
                        <a href={item.href} target="_blank" rel="noreferrer" className={s.link}>
                          {item.label}
                        </a>
                      ) : (
                        <Link href={item.href} className={s.link}>
                          {item.label}
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <Wordmark />

        <div className={s.legal}>
          <p>© 2026 TrapKiller. Open source, built in India.</p>
          <p>Automated findings are information, not legal advice.</p>
          <button type="button" onClick={toTop} className={s.up}>
            Back to top
            <ArrowUp size={15} strokeWidth={2.4} aria-hidden="true" />
          </button>
        </div>
      </div>
    </footer>
  );
}
