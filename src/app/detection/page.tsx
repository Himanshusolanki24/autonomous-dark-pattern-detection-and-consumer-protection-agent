import type { Metadata } from "next";
import { DetectionPage } from "@/components/site/detection/DetectionPage";

export const metadata: Metadata = {
  title: "Detection — TrapKiller",
  description:
    "TrapKiller marks the exact phrase a page is using on you and says what it does. See how a page is read, what counts as proof, and where it can be wrong.",
  alternates: { canonical: "/detection" },
};

export default function Page() {
  return <DetectionPage />;
}
