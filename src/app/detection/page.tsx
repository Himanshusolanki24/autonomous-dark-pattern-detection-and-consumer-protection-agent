import type { Metadata } from "next";
import { DetectionPage } from "@/components/site/detection/DetectionPage";

export const metadata: Metadata = {
  title: "Detection — TrapKiller",
  description:
    "TrapKiller reads the rendered page, marks the manipulative phrase, and keeps the rule, severity, and source element behind every finding.",
  alternates: { canonical: "/detection" },
};

export default function Page() {
  return <DetectionPage />;
}
