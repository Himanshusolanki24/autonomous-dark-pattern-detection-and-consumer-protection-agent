"use client";

// One offer, read by the extension's own rules in the visitor's browser. A thread
// runs from each marked phrase to the name of the trick.

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { check, WHY } from "@/components/home/TextCheck";
import s from "@/components/home/home.module.css";
import d from "./detection.module.css";

const OFFER = [
  "Last chance to stay on Premium.",
  "₹649 a month, plus a ₹49 convenience fee.",
  "Your plan automatically renews.",
  "To cancel, call us on a weekday.",
  "No thanks, I'll keep paying more",
];

let count = 0;
const LINES = OFFER.map((text) => ({ text, hits: check(text).map((hit) => ({ ...hit, id: count++ })) }));
const HITS = LINES.flatMap((line) => line.hits);

export function Reader() {
  const box = useRef<HTMLDivElement>(null);
  const [threads, setThreads] = useState<string[]>([]);
  const [active, setActive] = useState<number | null>(null);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const measure = () => {
      const home = el.getBoundingClientRect();
      // Hidden while another page is showing: keep the threads until it is back.
      if (!home.width) return;
      const find = (kind: string, id: number) => el.querySelector(`[data-${kind}="${id}"]`);
      setThreads(
        HITS.map(({ id }) => {
          const mark = find("mark", id);
          const name = find("name", id);
          if (!mark || !name) return "";
          const rects = mark.getClientRects();
          const from = rects[rects.length - 1];
          if (!from) return "";
          const to = name.getBoundingClientRect();
          const x = from.right - home.left - 1;
          const y = from.bottom - home.top;
          const edge = to.left - home.left;
          const end = to.top - home.top + 15;
          // Drop into the gap under the line, run to the margin, then bend to the name.
          const run = Math.max(x + 20, edge - 150);
          return `M${x} ${y - 1}Q${x} ${y + 9} ${x + 12} ${y + 9}H${run}C${edge - 70} ${y + 9} ${edge - 90} ${end} ${edge - 14} ${end}`;
        })
      );
    };
    measure();
    const resize = new ResizeObserver(measure);
    resize.observe(el);
    return () => resize.disconnect();
  }, []);

  return (
    <div ref={box} className={d.reader} data-focus={active !== null || undefined}>
      <div className={d.offer}>
        <p className={s.shopName}>StreamVault</p>
        <div className={d.offerText}>
          {LINES.map((line) => (
            <p key={line.text}>
              {line.hits.map((hit, i) => (
                <span key={hit.id}>
                  {line.text.slice(line.hits[i - 1]?.end ?? 0, hit.start)}
                  <mark data-mark={hit.id} className={cn(s.sweep, active === hit.id && d.lit)}>
                    {line.text.slice(hit.start, hit.end)}
                  </mark>
                </span>
              ))}
              {line.text.slice(line.hits[line.hits.length - 1]?.end ?? 0)}
            </p>
          ))}
        </div>
      </div>

      <ul className={d.names}>
        {HITS.map((hit) => (
          <li
            key={hit.id}
            data-name={hit.id}
            data-on={active === hit.id || undefined}
            onMouseEnter={() => setActive(hit.id)}
            onMouseLeave={() => setActive(null)}
          >
            <strong>{hit.label}</strong>
            <span>{WHY[hit.type]}</span>
          </li>
        ))}
      </ul>

      <svg className={d.threads} aria-hidden="true">
        {threads.map((path, i) => (
          <path key={i} d={path} pathLength={1} data-on={active === i || undefined} style={{ animationDelay: `${0.35 + i * 0.16}s` }} />
        ))}
      </svg>
    </div>
  );
}
