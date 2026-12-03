import type { Metadata } from "next";
import { HomePage } from "@/components/home/HomePage";

export const metadata: Metadata = {
  title: "TrapKiller — Leaving should be as easy as joining",
  description:
    "TrapKiller reads the page for manipulative design, walks the cancellation maze in a real browser, and freezes before the final click. You approve. It acts.",
};

export default function LandingPage() {
  return <HomePage />;
}
