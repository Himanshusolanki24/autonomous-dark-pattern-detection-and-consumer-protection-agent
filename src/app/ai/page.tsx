import type { Metadata } from "next";
import { AiLanding } from "@/components/ai/AiLanding";

export const metadata: Metadata = {
  title: "TrapKiller — The agent finds the trap. You make the call.",
  description:
    "TrapKiller detects dark patterns in your browser, explains the evidence, and walks a cancellation right up to the final click — then stops and waits for you.",
  openGraph: {
    title: "TrapKiller — Dark pattern defense",
    description:
      "The agent finds the trap. You make the call. Local-first detection, a real human approval gate, and an auditable record of every run.",
    type: "website",
  },
};

export default function AiPage() {
  return <AiLanding />;
}
