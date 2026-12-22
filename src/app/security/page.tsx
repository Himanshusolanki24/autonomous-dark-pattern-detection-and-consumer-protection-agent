import type { Metadata } from "next";
import { SecurityPage } from "@/components/site/security/SecurityPage";

export const metadata: Metadata = {
  title: "Security model — TrapKiller",
  description:
    "Four limits stand between the agent and anything it should not do. See what stops what, who sees which data, and what can still go wrong.",
  alternates: { canonical: "/security" },
};

export default function Page() {
  return <SecurityPage />;
}
