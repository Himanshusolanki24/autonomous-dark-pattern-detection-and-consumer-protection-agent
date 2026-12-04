import type { Metadata } from "next";
import { PricingPage } from "@/components/site/pricing/PricingPage";

export const metadata: Metadata = {
  title: "Pricing — TrapKiller",
  description:
    "Start free. Clean up with a one-time ₹149 Day Pass, or keep protection running for ₹249 a month. No card on this page, no auto-renewal on the pass.",
  alternates: { canonical: "/pricing" },
};

export default function Page() {
  return <PricingPage />;
}
