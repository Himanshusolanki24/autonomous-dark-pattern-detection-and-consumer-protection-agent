"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { confirmWithPasskey, fetchSignInMethods, passkeyMessage } from "@/lib/services/passkeyService";

/** Asks for a passkey or the password, then removes the account and everything stored with it. */
export function DeleteAccount() {
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [passkey, setPasskey] = useState(false);

  useEffect(() => {
    fetchSignInMethods().then((m) => setPasskey(m.passkeys.length > 0), () => {});
  }, []);

  const close = () => {
    setOpen(false);
    setPassword("");
    setError(null);
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await api.delete("/api/account", passkey ? { passkey: await confirmWithPasskey() } : { password });
      // A full load, so nothing from the old account stays in memory.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.assign("/");
    } catch (err) {
      setError(passkeyMessage(err));
      setBusy(false);
    }
  };

  return (
    <div className="rounded-xl border border-red-200 bg-danger-soft/60 p-4">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0 max-w-md">
          <p className="text-[15px] font-semibold text-red-800">Delete account</p>
          <p className="mt-0.5 text-[14px] leading-5 text-red-700">
            Removes your account, subscriptions, runs, findings and proof screenshots, and signs out the extension.
            This cannot be undone.
          </p>
        </div>
        {!open && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => setOpen(true)}
            className="shrink-0 border-red-300 bg-surface text-red-700 hover:bg-red-100"
          >
            Delete account
          </Button>
        )}
      </div>

      {open && (
        <form onSubmit={submit} className="mt-3 border-t border-red-200 pt-3">
          {passkey ? (
            <p className="text-[14px] text-red-800">You will be asked for your passkey to confirm.</p>
          ) : (
            <>
          <label htmlFor="delete-password" className="block text-[14px] font-medium text-red-800">
            Enter your password to confirm
          </label>
          <input
            id="delete-password"
            type="password"
            autoComplete="current-password"
            required
            autoFocus
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1.5 h-10 w-full max-w-xs rounded-xl border border-border-strong bg-surface px-3 text-[15.5px] text-foreground focus:border-brand focus:outline-none focus:ring-4 focus:ring-brand-soft"
          />
            </>
          )}
          {error && (
            <p role="alert" className="mt-2 text-[14px] text-red-700">
              {error}
            </p>
          )}
          <div className="mt-3 flex gap-2">
            <Button type="submit" size="sm" disabled={busy || (!passkey && !password)} className="bg-red-600 text-white hover:bg-red-700">
              {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
              Delete account
            </Button>
            <Button type="button" variant="outline" size="sm" onClick={close} disabled={busy}>
              Keep account
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
