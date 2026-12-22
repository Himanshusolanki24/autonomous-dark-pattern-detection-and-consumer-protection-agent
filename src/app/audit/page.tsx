import type { Metadata } from "next";
import { AuditPage } from "@/components/site/audit/AuditPage";

export const metadata: Metadata = {
  title: "Audit trail — TrapKiller",
  description:
    "Every run leaves a record: each click, each finding and your yes. Screenshots cover the personal details they recognise and are deleted after seven days.",
  alternates: { canonical: "/audit" },
};

export default function Page() {
  return <AuditPage />;
}
