"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Fingerprint, Loader2 } from "lucide-react";
import { RecoveryCode } from "@/components/auth/RecoveryCode";
import { Button } from "@/components/ui/button";
import { ApiError } from "@/lib/api";
import {
  addPasskey,
  fetchSignInMethods,
  newRecoveryCode,
  passkeyMessage,
  removePasskey,
  type SignInMethods,
} from "@/lib/services/passkeyService";

const day = (iso: string) => new Date(iso).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });

export function Passkeys() {
  const [methods, setMethods] = useState<SignInMethods | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [signInAgain, setSignInAgain] = useState(false);
  const [code, setCode] = useState<string | null>(null);

  const load = useCallback(
    () => fetchSignInMethods().then(setMethods, () => setError("Your passkeys could not be loaded. Refresh the page.")),
    []
  );
  useEffect(() => void load(), [load]);

  const run = async (name: string, work: () => Promise<unknown>) => {
    setBusy(name);
    setError(null);
    setSignInAgain(false);
    try {
      await work();
      await load();
    } catch (err) {
      setSignInAgain(err instanceof ApiError && err.code === "SIGN_IN_AGAIN");
      setError(passkeyMessage(err));
    } finally {
      setBusy(null);
    }
  };

  const makeCode = async () => setCode((await newRecoveryCode()).recoveryCode);
  const add = () =>
    run("add", async () => {
      await addPasskey();
      // The first passkey brings the recovery code with it.
      if (!methods?.hasRecoveryCode) await makeCode();
    });

  if (!methods) {
    return error ? (
      <p role="alert" className="text-[14.5px] text-red-700">{error}</p>
    ) : (
      <p className="text-[14.5px] text-zinc-500">Loading…</p>
    );
  }

  if (code) return <div className="max-w-sm"><RecoveryCode code={code} doneLabel="Done" onDone={() => setCode(null)} /></div>;

  return (
    <div>
      {methods.passkeys.length === 0 ? (
        <p className="max-w-md text-[14.5px] leading-5 text-zinc-500">
          We only keep a public key, so there is no password of yours
          here to steal.
        </p>
      ) : (
        <ul className="divide-y divide-border">
          {methods.passkeys.map((p) => (
            <li key={p.id} className="flex items-center justify-between gap-4 py-2.5 first:pt-0">
              <div className="min-w-0">
                <p className="text-[15px] font-medium">{p.name}</p>
                <p className="text-[14px] text-zinc-500">
                  {p.lastUsedAt ? `Last used ${day(p.lastUsedAt)}` : `Added ${day(p.createdAt)}`}
                  {p.synced ? ", synced to your other devices" : ", only on this device"}
                </p>
              </div>
              <Button variant="outline" size="sm" disabled={busy !== null} onClick={() => void run(p.id, () => removePasskey(p.id))}>
                Remove
              </Button>
            </li>
          ))}
        </ul>
      )}

      {error && (
        <p role="alert" className="mt-3 text-[14.5px] text-red-700">
          {error}{" "}
          {signInAgain && (
            <Link href="/sign-in" className="font-medium underline">
              Sign in again
            </Link>
          )}
        </p>
      )}

      <div className="mt-3 flex flex-wrap gap-2">
        <Button size="sm" disabled={busy !== null} onClick={() => void add()}>
          {busy === "add" ? <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" /> : <Fingerprint className="h-3.5 w-3.5" aria-hidden="true" />}
          Add a passkey
        </Button>
        {methods.passkeys.length > 0 && (
          <Button variant="outline" size="sm" disabled={busy !== null} onClick={() => void run("code", makeCode)}>
            {methods.hasRecoveryCode ? "Replace recovery code" : "Get a recovery code"}
          </Button>
        )}
      </div>
    </div>
  );
}
