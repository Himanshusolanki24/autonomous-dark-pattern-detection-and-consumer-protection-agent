"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Fingerprint, Loader2, Shield } from "lucide-react";
import { schibsted, schibstedRupee } from "@/components/home/font";
import { Ribbon } from "@/components/ui/ribbon";
import { register, signIn } from "@/lib/services/authService";
import { passkeyMessage, passkeySignIn, passkeySignUp, recoverAccount } from "@/lib/services/passkeyService";
import { cn } from "@/lib/utils";
import { RecoveryCode } from "./RecoveryCode";
import s from "./auth.module.css";

export type AuthMode = "signin" | "register" | "recover";

const CODE_LENGTH = 20;
const codeChars = (value: string) => value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, CODE_LENGTH);
const codeGroups = (value: string) => codeChars(value).match(/.{1,5}/g)?.join("-") ?? "";

const TITLES: Record<AuthMode, string> = {
  signin: "Sign in",
  register: "Create your account",
  recover: "Get back in",
};

/** What the slab says: a few big words and one plain sentence. */
function slabWords(mode: AuthMode | "code", withPassword: boolean): [string, string] {
  if (mode === "code") return ["Keep this one safe.", "If you lose every device with your passkey, this code gets you back in. We cannot show it again."];
  if (mode === "recover") return ["Pick up the thread.", "Your code works once. You get a new one, and every other device is signed out."];
  if (withPassword) return ["A passkey is safer.", "It cannot be guessed, reused or typed into a fake site. You can add one later in Settings."];
  if (mode === "register") return ["Nothing to remember.", "Your device makes a passkey for you, so there is no password for anyone to steal."];
  return ["You are the key.", "Your face, fingerprint or PIN stays on your device. We only ever get a public key."];
}

export function AuthPage({ initialMode }: { initialMode: AuthMode }) {
  const router = useRouter();
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [withPassword, setWithPassword] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [recovery, setRecovery] = useState("");
  const [newCode, setNewCode] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const go = () => {
    setDone(true);
    router.push("/dashboard");
    router.refresh();
  };

  /** Runs one way of signing in. A closed passkey prompt is not an error. */
  const attempt = async (work: () => Promise<{ recoveryCode?: string } | object>) => {
    setBusy(true);
    setError(null);
    try {
      const result = await work();
      if ("recoveryCode" in result && result.recoveryCode) setNewCode(result.recoveryCode);
      else go();
    } catch (err) {
      setError(passkeyMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (mode === "recover" && codeChars(recovery).length < CODE_LENGTH) {
      setError(`The code has ${CODE_LENGTH} letters and numbers. This one is ${CODE_LENGTH - codeChars(recovery).length} short.`);
      return;
    }
    void attempt(() => {
      if (mode === "recover") return recoverAccount(email, recovery);
      if (mode === "signin") return signIn(email, password);
      return withPassword
        ? register(email, password, name.trim() || undefined)
        : passkeySignUp(email, name.trim() || undefined);
    });
  };

  const show = (next: AuthMode) => {
    setMode(next);
    setError(null);
    setWithPassword(false);
  };

  const usesPasskey = !withPassword && mode !== "recover";
  const [big, small] = slabWords(newCode ? "code" : mode, withPassword);
  // The ribbon untwists as the form fills in.
  const calm =
    newCode
      ? 1
      : mode === "signin"
        ? 0.25
        : mode === "recover"
          ? codeChars(recovery).length / CODE_LENGTH
          : /.+@.+\..+/.test(email)
            ? 1
            : Math.min(email.length, 14) / 20;
  const locked = busy || done;
  const icon = busy ? (
    <Loader2 size={20} className="animate-spin" aria-hidden="true" />
  ) : usesPasskey ? (
    <Fingerprint size={21} aria-hidden="true" />
  ) : null;

  return (
    <div className={cn(s.page, "app-dark", schibsted.variable, schibstedRupee.variable)}>
      <div className={s.slab} data-mode={newCode ? "code" : mode}>
        <Ribbon className={s.ribbon} calm={calm} busy={busy} done={done} />
        <Link href="/" className={s.brand}>
          <Shield size={22} strokeWidth={2.6} aria-hidden="true" />
          TrapKiller
        </Link>
        <div className={s.words}>
          <p>{big}</p>
          <p>{small}</p>
        </div>
      </div>

      <main className={s.side}>
        <div className={s.top}>
          {!newCode && (
            <>
              <span>{mode === "signin" ? "New here?" : "Have an account?"}</span>
              <button type="button" className={s.link} onClick={() => show(mode === "signin" ? "register" : "signin")}>
                {mode === "signin" ? "Create an account" : "Sign in"}
              </button>
            </>
          )}
        </div>

        <div className={s.middle}>
          <h1>{newCode ? "Save your recovery code" : TITLES[mode]}</h1>

          {newCode ? (
            <RecoveryCode
              code={newCode}
              doneLabel="Open TrapKiller"
              onDone={go}
              look={{ code: s.codeBox, copy: s.plain, saved: s.saved, done: s.main }}
            />
          ) : (
            <>
              {mode === "signin" && !withPassword && (
                <button type="button" className={s.main} disabled={locked} onClick={() => void attempt(passkeySignIn)}>
                  {icon}
                  Sign in with a passkey
                </button>
              )}

              {(mode !== "signin" || withPassword) && (
                <form className={s.form} onSubmit={submit}>
                  {mode === "register" && (
                    <label>
                      <div>
                        Name <span>(optional)</span>
                      </div>
                      <input className={s.field} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" maxLength={120} />
                    </label>
                  )}
                  <label>
                    Email
                    <input
                      className={s.field}
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      autoComplete="email"
                      placeholder="you@example.com"
                    />
                  </label>
                  {withPassword && (
                    <label>
                      <div>
                        Password {mode === "register" && <span>(10 characters or more, with a number)</span>}
                      </div>
                      <input
                        className={s.field}
                        type="password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        autoComplete={mode === "signin" ? "current-password" : "new-password"}
                        minLength={mode === "register" ? 10 : 1}
                      />
                    </label>
                  )}
                  {mode === "recover" && (
                    <label>
                      Recovery code
                      <input
                        className={cn(s.field, s.code)}
                        required
                        value={recovery}
                        onChange={(e) => setRecovery(codeGroups(e.target.value))}
                        autoComplete="off"
                        spellCheck={false}
                        placeholder="XXXXX-XXXXX-XXXXX-XXXXX"
                      />
                    </label>
                  )}
                  <button type="submit" className={s.main} disabled={locked}>
                    {icon}
                    {mode === "signin" ? "Sign in" : mode === "recover" ? "Get back in" : withPassword ? "Create account" : "Create a passkey"}
                  </button>
                </form>
              )}

              {error && (
                <p role="alert" className={s.error}>
                  {error}
                </p>
              )}

              {mode !== "recover" && (
                <div className={s.links}>
                  <button
                    type="button"
                    className={s.link}
                    onClick={() => {
                      setError(null);
                      setWithPassword(!withPassword);
                    }}
                  >
                    {withPassword ? "Use a passkey" : "Use a password"}
                  </button>
                  {mode === "signin" && (
                    <button type="button" className={s.link} onClick={() => show("recover")}>
                      Lost your passkey?
                    </button>
                  )}
                </div>
              )}
            </>
          )}
        </div>

      </main>
    </div>
  );
}
