import type { Metadata } from "next";
import { PatternsPage } from "@/components/site/patterns/PatternsPage";

export const metadata: Metadata = {
  title: "Dark pattern library — TrapKiller",
  description:
    "Thirteen dark patterns, each in the words a page would use on you, with why it works and what you can do about it.",
  alternates: { canonical: "/patterns" },
};

export default function Page() {
  return <PatternsPage />;
}
