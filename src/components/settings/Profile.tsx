"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Check, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { api, ApiError } from "@/lib/api";
import { fetchMe, signOut } from "@/lib/services/authService";

export function Profile() {
  const router = useRouter();
  const [email, setEmail] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [saved, setSaved] = useState<string | null>(null);
  const [state, setState] = useState<"idle" | "saving" | "saved">("idle");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchMe().then(
      ({ user }) => {
        setEmail(user.email);
        setName(user.name ?? "");
        setSaved(user.name ?? "");
      },
      () => setError("Your account could not be loaded. Refresh the page.")
    );
  }, []);

  const save = async (event: FormEvent) => {
    event.preventDefault();
    setState("saving");
    setError(null);
    try {
      await api.patch("/api/profile", { full_name: name.trim() });
      setSaved(name.trim());
      setState("saved");
      window.dispatchEvent(new Event("tk:profile"));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Your name could not be saved. Try again.");
      setState("idle");
    }
  };

  const leave = async (everywhere: boolean) => {
    try {
      await signOut(everywhere);
      router.push("/sign-in");
      router.refresh();
    } catch {
      setError("Signing out did not work. Try again.");
    }
  };

  const same = saved === null || name.trim() === saved;
  return (
    <>
      <form onSubmit={save} className="flex flex-wrap items-end gap-3">
        <label className="min-w-56 flex-1">
          <span className="font-semibold">Name</span>
          <input
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setState("idle");
            }}
            required
            maxLength={120}
            autoComplete="name"
            disabled={saved === null}
            className="mt-1.5 h-12 w-full rounded-2xl border border-border-strong bg-transparent px-4 focus:border-brand focus:outline-none focus:ring-4 focus:ring-brand/15"
          />
        </label>
        <Button type="submit" className="h-12 min-w-28" disabled={state === "saving" || same}>
          {state === "saved" && same ? (
            <>
              <Check size={17} aria-hidden="true" /> Saved
            </>
          ) : (
            "Save name"
          )}
        </Button>
      </form>
      {error && (
        <p role="alert" className="mt-3 text-red-700">
          {error}
        </p>
      )}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <p>
          <span className="text-zinc-500">Signed in as</span> <strong className="font-semibold [overflow-wrap:anywhere]">{email ?? "…"}</strong>
        </p>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => void leave(false)}>
            <LogOut size={16} aria-hidden="true" /> Sign out
          </Button>
          <Button variant="outline" onClick={() => void leave(true)}>
            Sign out everywhere
          </Button>
        </div>
      </div>
    </>
  );
}
