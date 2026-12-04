import type { Metadata } from "next";
import { CancellationPage } from "@/components/site/cancellation/CancellationPage";

export const metadata: Metadata = {
  title: "Cancellation — TrapKiller",
  description:
    "The agent walks the cancellation path, handles retention offers, and freezes before the irreversible click. You approve; it acts.",
  alternates: { canonical: "/cancellation" },
};

export default function Page() {
  return <CancellationPage />;
}
