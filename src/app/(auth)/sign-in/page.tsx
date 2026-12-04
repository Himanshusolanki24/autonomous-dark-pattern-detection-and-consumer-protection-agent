"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, KeyRound, Loader2, Shield, ShieldCheck, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ApiError } from "@/lib/api";
import {
  demoSignIn,
  fetchAuthConfig,
  signIn,
  register,
  type AuthConfig,
} from "@/lib/services/authService";
import { cn } from "@/lib/utils";

type Mode = "signin" | "register";

function messageOf(err: unknown): string {
  if (err instanceof ApiError) return err.message;
  return "Something went wrong. Try again.";
}

export default function SignInPage() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("signin");
  const [config, setConfig] = useState<AuthConfig | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchAuthConfig()
      .then(setConfig)
      .catch(() => setConfig({ authRequired: true, demoEnabled: false, appUrl: null }));
  }, []);

  const go = () => {
    router.push("/dashboard");
    router.refresh();
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      if (mode === "register") {
        await register(email, password, name.trim() || undefined);
      } else {
        await signIn(email, password);
      }
      go();
    } catch (err) {
      setError(messageOf(err));
    } finally {
      setBusy(false);
    }
  };

  const signInDemo = async () => {
    setBusy(true);
    setError(null);
    try {
      await demoSignIn();
      go();
    } catch (err) {
      setError(messageOf(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="app-dark relative flex min-h-screen items-center justify-center overflow-hidden bg-background px-4 py-10 text-foreground">
      <div aria-hidden="true" className="lab-grid-faint absolute inset-0 [mask-image:radial-gradient(55%_55%_at_50%_45%,black,transparent)]" />
      <div aria-hidden="true" className="absolute -left-24 top-1/4 h-72 w-72 rounded-full bg-brand/10 blur-3xl" />
      <div aria-hidden="true" className="absolute -right-24 bottom-1/4 h-72 w-72 rounded-full bg-white/[0.035] blur-3xl" />

      <div className="relative w-full max-w-md">
        <Link href="/" className="mx-auto flex w-fit items-center gap-2.5 focus-visible:outline-none">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand text-[#111214] shadow-[0_8px_22px_-10px_rgba(255,213,74,0.6)]">
            <Shield className="h-4.5 w-4.5" strokeWidth={2.5} aria-hidden="true" />
          </span>
          <span>
            <span className="font-display block text-[20px] font-bold leading-none tracking-tight">TrapKiller</span>
            <span className="mt-1 block font-mono text-[9.5px] uppercase tracking-[0.16em] text-zinc-400">
              Evidence lab
            </span>
          </span>
        </Link>

        <div className="panel mt-6 overflow-hidden">
          <div className="border-b border-border px-5 py-4">
            <h1 className="font-display text-[20px] font-bold">
              {mode === "signin" ? "Sign in" : "Create your account"}
            </h1>
            <p className="mt-1 text-[12.5px] leading-5 text-zinc-500">
              {mode === "signin"
                ? "Your sessions, subscriptions, and extension connection live under this account."
                : "One account for the web app and the Chrome/Edge extension."}
            </p>
          </div>

          <div className="px-5 py-4">
            <div className="mb-4 grid grid-cols-2 gap-1 rounded-xl border border-border bg-zinc-50 p-1" role="tablist">
              {(["signin", "register"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  role="tab"
                  aria-selected={mode === m}
                  onClick={() => {
                    setMode(m);
                    setError(null);
                  }}
                  className={cn(
                    "flex items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-[12px] font-medium transition-colors",
                    mode === m ? "bg-surface text-foreground shadow-card" : "text-zinc-500 hover:text-foreground"
                  )}
                >
                  {m === "signin" ? <KeyRound className="h-3.5 w-3.5" aria-hidden="true" /> : <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />}
                  {m === "signin" ? "Sign in" : "Register"}
                </button>
              ))}
            </div>

            <form onSubmit={(e) => void submit(e)} className="space-y-3">
              {mode === "register" && (
                <label className="block text-[12px] font-medium">
                  Name <span className="font-normal text-zinc-400">(optional)</span>
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    autoComplete="name"
                    className="mt-1 h-11 w-full rounded-xl border border-border-strong bg-surface px-3 text-[14px] focus:border-brand focus:outline-none focus:ring-4 focus:ring-brand/15"
                    placeholder="Your name"
                  />
                </label>
              )}
              <label className="block text-[12px] font-medium">
                Email
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  className="mt-1 h-11 w-full rounded-xl border border-border-strong bg-surface px-3 text-[14px] focus:border-brand focus:outline-none focus:ring-4 focus:ring-brand/15"
                  placeholder="you@example.com"
                />
              </label>
              <label className="block text-[12px] font-medium">
                Password
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete={mode === "signin" ? "current-password" : "new-password"}
                  minLength={mode === "register" ? 10 : 1}
                  className="mt-1 h-11 w-full rounded-xl border border-border-strong bg-surface px-3 text-[14px] focus:border-brand focus:outline-none focus:ring-4 focus:ring-brand/15"
                  placeholder={mode === "register" ? "At least 10 characters, with a number" : "Your password"}
                />
              </label>

              {error && (
                <p role="alert" className="rounded-lg border border-red-200 bg-danger-soft px-3 py-2 text-[12.5px] text-red-700">
                  {error}
                </p>
              )}

              <Button type="submit" className="w-full" disabled={busy}>
                {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
                {busy ? "Please wait…" : mode === "signin" ? "Sign in" : "Create account"}
                {!busy && <ArrowRight className="h-4 w-4" aria-hidden="true" />}
              </Button>
            </form>

            {config?.demoEnabled && (
              <div className="mt-4 border-t border-border pt-4">
                <Button variant="outline" className="w-full" onClick={() => void signInDemo()} disabled={busy}>
                  <ShieldCheck className="h-4 w-4 text-brand" aria-hidden="true" />
                  Use the demo account
                </Button>
                <p className="mt-2 text-center text-[11px] text-zinc-400">
                  Demo credentials: demo@trapkiller.dev · TrapKiller!2026
                </p>
              </div>
            )}

            {config && !config.authRequired && (
              <div className="mt-4 text-center">
                <Link href="/dashboard" className="text-[12px] font-medium text-brand hover:underline">
                  Continue without an account (local development)
                </Link>
              </div>
            )}
          </div>
        </div>

        <p className="mt-4 text-center text-[11px] leading-5 text-zinc-400">
          Passwords are hashed with scrypt and a unique salt. The app stores a signed JWT in an HttpOnly cookie; the
          extension stores its own token and never receives your password.
        </p>
      </div>
    </div>
  );
}
