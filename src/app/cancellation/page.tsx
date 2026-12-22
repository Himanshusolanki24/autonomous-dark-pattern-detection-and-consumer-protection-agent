import type { Metadata } from "next";
import { CancellationPage } from "@/components/site/cancellation/CancellationPage";

export const metadata: Metadata = {
  title: "Cancellation — TrapKiller",
  description:
    "The agent goes through the cancellation screens and turns down the offers. It stops at the last button and waits for your yes.",
  alternates: { canonical: "/cancellation" },
};

export default function Page() {
  return <CancellationPage />;
}
