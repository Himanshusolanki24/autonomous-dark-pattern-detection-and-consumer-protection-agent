import type { Metadata } from "next";
import { PatternsPage } from "@/components/site/patterns/PatternsPage";

export const metadata: Metadata = {
  title: "Dark pattern library — TrapKiller",
  description:
    "The thirteen deceptive-design categories named by the CCPA, with the phrase, family, severity, and rule behind each finding.",
  alternates: { canonical: "/patterns" },
};

export default function Page() {
  return <PatternsPage />;
}
