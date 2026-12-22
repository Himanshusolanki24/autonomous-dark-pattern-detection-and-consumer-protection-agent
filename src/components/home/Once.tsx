"use client";

// Marks its box `data-run="wait"` until it is on screen, then "go". The page is
// complete without it: with no script or with reduced motion, neither is set.

import { useEffect, useRef, useState } from "react";

export function Once({ className, children, amount = 0.45 }: { className?: string; children: React.ReactNode; amount?: number }) {
  const box = useRef<HTMLDivElement>(null);
  const [run, setRun] = useState<"wait" | "go" | undefined>(undefined);

  useEffect(() => {
    const el = box.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setRun("go");
          seen.disconnect();
        } else setRun("wait");
      },
      { threshold: amount }
    );
    seen.observe(el);
    return () => seen.disconnect();
  }, [amount]);

  return (
    <div ref={box} className={className} data-run={run}>
      {children}
    </div>
  );
}
