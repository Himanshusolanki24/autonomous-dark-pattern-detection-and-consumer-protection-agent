import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { authRequired, getCurrentUser } from "@/server/auth/session";

export const metadata: Metadata = {
  title: "TrapKiller — AI agent control center",
  description:
    "Monitor your AI agent as it detects dark patterns and navigates subscription cancellation flows.",
  robots: { index: false, follow: false },
};

export default async function AppLayout({ children }: LayoutProps<"/">) {
  // Production requires an account. Local development keeps the zero-setup demo.
  if (authRequired()) {
    const user = await getCurrentUser();
    if (!user) redirect("/sign-in");
  }

  return <AppShell>{children}</AppShell>;
}
