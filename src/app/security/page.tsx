import type { Metadata } from "next";
import { SecurityPage } from "@/components/site/security/SecurityPage";

export const metadata: Metadata = {
  title: "Security model — TrapKiller",
  description:
    "Four bounded actions, an SSRF firewall, a server-enforced approval gate, and seven-day proof retention. The limits are the product.",
  alternates: { canonical: "/security" },
};

export default function Page() {
  return <SecurityPage />;
}
