import type { Metadata } from "next";
import { HomePage } from "@/components/home/HomePage";

export const metadata: Metadata = {
  title: "TrapKiller: leaving should be as easy as joining",
  description:
    "TrapKiller spots the tricks on a page, walks the cancellation in a real browser, and stops before the final click until you approve it.",
};

export default function LandingPage() {
  return <HomePage />;
}
