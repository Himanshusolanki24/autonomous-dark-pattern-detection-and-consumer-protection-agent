import type { Metadata } from "next";
import { AuditPage } from "@/components/site/audit/AuditPage";

export const metadata: Metadata = {
  title: "Audit trail — TrapKiller",
  description:
    "Every finding, action, approval, and outcome is written down. Replay the decisions and keep a proof of the moment that mattered.",
  alternates: { canonical: "/audit" },
};

export default function Page() {
  return <AuditPage />;
}
