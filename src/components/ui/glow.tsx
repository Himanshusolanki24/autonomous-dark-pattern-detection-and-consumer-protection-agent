"use client";

import type { ComponentPropsWithoutRef, PointerEvent } from "react";
import { cn } from "@/lib/utils";

const follow = (event: PointerEvent<HTMLElement>) => {
  const box = event.currentTarget.getBoundingClientRect();
  event.currentTarget.style.setProperty("--x", `${event.clientX - box.left}px`);
  event.currentTarget.style.setProperty("--y", `${event.clientY - box.top}px`);
};

/** A panel whose surface warms up under the pointer. The look is `.glow` in globals.css. */
export function Glow({ className, ...props }: ComponentPropsWithoutRef<"section">) {
  return <section {...props} onPointerMove={follow} className={cn("panel glow", className)} />;
}
