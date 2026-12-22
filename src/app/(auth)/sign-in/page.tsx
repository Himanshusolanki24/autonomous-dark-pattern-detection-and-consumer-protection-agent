import type { Metadata } from "next";
import { AuthPage } from "@/components/auth/AuthPage";

export const metadata: Metadata = { title: "Sign in to TrapKiller" };

/** `/sign-in?new` opens on creating an account. */
export default async function SignInPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return <AuthPage initialMode={"new" in (await searchParams) ? "register" : "signin"} />;
}
