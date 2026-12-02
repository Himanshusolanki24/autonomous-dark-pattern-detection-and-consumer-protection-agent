"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Check,
  Copy,
  KeyRound,
  Link2,
  Loader2,
  LogOut,
  Play,
  Plus,
  Puzzle,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { PageHeader } from "@/components/ui/case";
import { Button } from "@/components/ui/button";
import { ApiError } from "@/lib/api";
import { startCancellation } from "@/lib/services/taskService";
import {
  addSubscription,
  fetchSubscriptions,
  removeSubscription,
  type SubscriptionAccount,
} from "@/lib/services/subscriptionService";
import {
  createPairingCode,
  fetchMe,
  signOut,
  type AuthUser,
  type PairingCode,
} from "@/lib/services/authService";
import { cn } from "@/lib/utils";

const CURRENCIES = ["INR", "USD", "EUR", "GBP"] as const;

const EMPTY_FORM = {
  serviceName: "",
  accountUrl: "",
  accountEmail: "",
  planName: "",
  price: "",
  currency: "INR",
};

function messageOf(err: unknown): string {
  if (err instanceof ApiError) return err.message;
  if (err instanceof Error) return err.message;
  return "Something went wrong. Try again.";
}

function splitCode(code: string): string {
  return `${code.slice(0, 4)}-${code.slice(4)}`;
}

function statusTone(status: SubscriptionAccount["status"]): string {
  switch (status) {
    case "active":
      return "border-emerald-200 bg-success-soft text-emerald-700";
    case "cancelling":
      return "border-amber-200 bg-warning-soft text-amber-700";
    case "cancelled":
      return "border-border bg-zinc-100 text-zinc-500";
    default:
      return "border-border bg-zinc-50 text-zinc-600";
  }
}

export default function ConnectionsPage() {
  const router = useRouter();
  const [me, setMe] = useState<AuthUser | null>(null);
  const [authRequired, setAuthRequired] = useState(false);
  const [accounts, setAccounts] = useState<SubscriptionAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [pairing, setPairing] = useState<PairingCode | null>(null);
  const [pairingBusy, setPairingBusy] = useState(false);
  const [copied, setCopied] = useState(false);

  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [meRes, subsRes] = await Promise.all([fetchMe(), fetchSubscriptions()]);
      setMe(meRes.user);
      setAuthRequired(meRes.authRequired);
      setAccounts(subsRes);
      setError(null);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        router.replace("/sign-in");
        return;
      }
      setError(messageOf(err));
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    // load() only sets state after awaiting the API; the rule can't see past the await.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);

  const makeCode = async () => {
    setPairingBusy(true);
    setError(null);
    setCopied(false);
    try {
      setPairing(await createPairingCode());
    } catch (err) {
      setError(messageOf(err));
    } finally {
      setPairingBusy(false);
    }
  };

  const copyCode = async () => {
    if (!pairing) return;
    try {
      await navigator.clipboard.writeText(splitCode(pairing.code));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("Could not copy automatically. Select the code and copy it manually.");
    }
  };

  const submitAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const created = await addSubscription({
        serviceName: form.serviceName.trim(),
        accountUrl: form.accountUrl.trim(),
        accountEmail: form.accountEmail.trim() || undefined,
        planName: form.planName.trim() || undefined,
        price: form.price.trim() || undefined,
        currency: form.currency,
        source: "manual",
      });
      setAccounts((prev) => [created, ...prev]);
      setForm(EMPTY_FORM);
      setShowAdd(false);
      setNotice(`${created.serviceName} added. The extension will see it on your next sync.`);
    } catch (err) {
      setError(messageOf(err));
    } finally {
      setSaving(false);
    }
  };

  const deleteAccount = async (account: SubscriptionAccount) => {
    if (!window.confirm(`Remove ${account.serviceName} from your subscription accounts?`)) return;
    setBusyId(account.id);
    setError(null);
    try {
      await removeSubscription(account.id);
      setAccounts((prev) => prev.filter((a) => a.id !== account.id));
    } catch (err) {
      setError(messageOf(err));
    } finally {
      setBusyId(null);
    }
  };

  const cancelWithAgent = async (account: SubscriptionAccount) => {
    setBusyId(account.id);
    setError(null);
    try {
      const res = await startCancellation({
        goal: "cancel_subscription",
        targetUrl: account.accountUrl,
        subscriptionId: account.id,
      });
      router.push(`/agent?session=${res.sessionId}`);
    } catch (err) {
      setError(messageOf(err));
      setBusyId(null);
    }
  };

  const doSignOut = async (allDevices: boolean) => {
    try {
      await signOut(allDevices);
      router.push("/sign-in");
      router.refresh();
    } catch (err) {
      setError(messageOf(err));
    }
  };

  return (
    <div className="max-w-4xl space-y-5">
      <PageHeader
        eyebrow="Workspace"
        title="Connections"
        lede="Connect the Chrome/Edge extension to this account and keep the subscriptions you want TrapKiller to watch in one place."
      />

      {error && (
        <div role="alert" className="rounded-xl border border-red-200 bg-danger-soft px-4 py-3 text-[13px] text-red-700">
          {error}
        </div>
      )}
      {notice && (
        <div role="status" className="rounded-xl border border-emerald-200 bg-success-soft px-4 py-3 text-[13px] text-emerald-800">
          {notice}
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-2">
        {/* ── Extension pairing ─────────────────── */}
        <section className="panel overflow-hidden">
          <div className="flex items-start gap-3 border-b border-border px-5 py-4">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-brand" aria-hidden="true">
              <Puzzle className="h-4 w-4" />
            </span>
            <div>
              <h2 className="font-display text-[14.5px] font-semibold">Browser extension</h2>
              <p className="mt-0.5 text-[12px] leading-5 text-zinc-500">
                Chrome and Edge. The extension gets a signed token — never your password.
              </p>
            </div>
          </div>
          <div className="px-5 py-4">
            {pairing ? (
              <div>
                <p className="eyebrow text-[9.5px]">Connection code</p>
                <div className="mt-2 flex items-center gap-2">
                  <code className="flex-1 rounded-xl border border-border-strong bg-zinc-50 px-4 py-3 text-center font-mono text-[24px] font-bold tracking-[0.18em] text-foreground">
                    {splitCode(pairing.code)}
                  </code>
                  <Button variant="outline" size="icon" onClick={() => void copyCode()} aria-label="Copy connection code">
                    {copied ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
                  </Button>
                </div>
                <p className="mt-2 text-[11.5px] text-zinc-500">
                  Single use. Expires at {new Date(pairing.expiresAt).toLocaleTimeString()}. Open the extension and paste it.
                </p>
                <button
                  type="button"
                  onClick={() => void makeCode()}
                  className="mt-2 text-[11.5px] font-medium text-brand hover:underline"
                >
                  Create a new code
                </button>
              </div>
            ) : (
              <div>
                <p className="text-[12.5px] leading-5 text-zinc-600">
                  Generate a one-time code, then paste it into the extension popup. Codes expire in 5 minutes.
                </p>
                <Button onClick={() => void makeCode()} disabled={pairingBusy} className="mt-3">
                  {pairingBusy ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <KeyRound className="h-4 w-4" aria-hidden="true" />
                  )}
                  {pairingBusy ? "Creating…" : "Create connection code"}
                </Button>
              </div>
            )}

            <ol className="mt-5 space-y-2 border-t border-border pt-4 text-[12px] leading-5 text-zinc-600">
              <li className="flex gap-2">
                <span className="font-mono text-[10px] text-zinc-400">01</span>
                <span>
                  Open <code className="rounded bg-zinc-100 px-1 py-0.5 font-mono text-[10.5px]">chrome://extensions</code> (or{" "}
                  <code className="rounded bg-zinc-100 px-1 py-0.5 font-mono text-[10.5px]">edge://extensions</code>), enable
                  Developer mode, and choose <strong>Load unpacked</strong>.
                </span>
              </li>
              <li className="flex gap-2">
                <span className="font-mono text-[10px] text-zinc-400">02</span>
                <span>
                  Pick the <code className="rounded bg-zinc-100 px-1 py-0.5 font-mono text-[10.5px]">extension/</code> folder in
                  this repository.
                </span>
              </li>
              <li className="flex gap-2">
                <span className="font-mono text-[10px] text-zinc-400">03</span>
                <span>Open the extension, paste the code, and press Connect.</span>
              </li>
            </ol>
          </div>
        </section>

        {/* ── Account ───────────────────────────── */}
        <section className="panel overflow-hidden">
          <div className="flex items-start gap-3 border-b border-border px-5 py-4">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-zinc-100 text-zinc-500" aria-hidden="true">
              <ShieldCheck className="h-4 w-4" />
            </span>
            <div>
              <h2 className="font-display text-[14.5px] font-semibold">Account security</h2>
              <p className="mt-0.5 text-[12px] leading-5 text-zinc-500">
                Salted scrypt hashes at rest, short-lived signed sessions in transit.
              </p>
            </div>
          </div>
          <div className="px-5 py-4">
            {loading ? (
              <p className="flex items-center gap-2 text-[13px] text-zinc-500">
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Loading account…
              </p>
            ) : (
              <>
                <p className="eyebrow text-[9.5px]">Signed in as</p>
                <p className="mt-1 text-[14px] font-semibold">{me?.name || "TrapKiller user"}</p>
                <p className="font-mono text-[12px] text-zinc-500">{me?.email ?? "unknown"}</p>

                <div className="mt-4 rounded-xl border border-border bg-zinc-50/70 p-3 text-[11.5px] leading-5 text-zinc-600">
                  <p className="flex items-center gap-1.5 font-medium text-foreground">
                    <Link2 className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
                    How the extension authenticates
                  </p>
                  <p className="mt-1">
                    The connection code is exchanged once for a 7-day JWT. The extension sends it as a bearer token; the app
                    checks the signature and the account&apos;s token version on every request. Passwords are never stored or
                    sent to the extension.
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap gap-2 border-t border-border pt-4">
                  <Button variant="outline" size="sm" onClick={() => void doSignOut(false)}>
                    <LogOut className="h-3.5 w-3.5" aria-hidden="true" /> Sign out
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => void doSignOut(true)}>
                    Sign out everywhere
                  </Button>
                </div>
                {!authRequired && (
                  <p className="mt-2 text-[11px] text-zinc-400">
                    Local development: auth is optional, so this is the shared demo account.
                  </p>
                )}
              </>
            )}
          </div>
        </section>
      </div>

      {/* ── Subscription accounts ───────────────── */}
      <section className="panel overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4">
          <div>
            <h2 className="font-display text-[14.5px] font-semibold">Subscription accounts</h2>
            <p className="mt-0.5 text-[12px] text-zinc-500">
              {accounts.length === 0
                ? "Add the services you pay for. The extension can add them too."
                : `${accounts.length} account${accounts.length === 1 ? "" : "s"} linked to this workspace.`}
            </p>
          </div>
          <Button size="sm" onClick={() => setShowAdd((v) => !v)}>
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Add account
          </Button>
        </div>

        {showAdd && (
          <form onSubmit={(e) => void submitAccount(e)} className="border-b border-border bg-zinc-50/50 px-5 py-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="text-[12px] font-medium">
                Service name
                <input
                  required
                  value={form.serviceName}
                  onChange={(e) => setForm({ ...form, serviceName: e.target.value })}
                  placeholder="Netflix"
                  className="mt-1 h-10 w-full rounded-lg border border-border-strong bg-surface px-3 text-[13px] focus:border-brand focus:outline-none focus:ring-4 focus:ring-brand/15"
                />
              </label>
              <label className="text-[12px] font-medium">
                Account page
                <input
                  required
                  value={form.accountUrl}
                  onChange={(e) => setForm({ ...form, accountUrl: e.target.value })}
                  placeholder="https://netflix.com/account"
                  className="mt-1 h-10 w-full rounded-lg border border-border-strong bg-surface px-3 font-mono text-[12.5px] focus:border-brand focus:outline-none focus:ring-4 focus:ring-brand/15"
                />
              </label>
              <label className="text-[12px] font-medium">
                Account email <span className="font-normal text-zinc-400">(optional)</span>
                <input
                  type="email"
                  value={form.accountEmail}
                  onChange={(e) => setForm({ ...form, accountEmail: e.target.value })}
                  placeholder="you@example.com"
                  className="mt-1 h-10 w-full rounded-lg border border-border-strong bg-surface px-3 text-[13px] focus:border-brand focus:outline-none focus:ring-4 focus:ring-brand/15"
                />
              </label>
              <label className="text-[12px] font-medium">
                Plan <span className="font-normal text-zinc-400">(optional)</span>
                <input
                  value={form.planName}
                  onChange={(e) => setForm({ ...form, planName: e.target.value })}
                  placeholder="Premium"
                  className="mt-1 h-10 w-full rounded-lg border border-border-strong bg-surface px-3 text-[13px] focus:border-brand focus:outline-none focus:ring-4 focus:ring-brand/15"
                />
              </label>
              <label className="text-[12px] font-medium">
                Price <span className="font-normal text-zinc-400">(optional)</span>
                <input
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  placeholder="649"
                  className="mt-1 h-10 w-full rounded-lg border border-border-strong bg-surface px-3 text-[13px] focus:border-brand focus:outline-none focus:ring-4 focus:ring-brand/15"
                />
              </label>
              <label className="text-[12px] font-medium">
                Currency
                <select
                  value={form.currency}
                  onChange={(e) => setForm({ ...form, currency: e.target.value })}
                  className="mt-1 h-10 w-full rounded-lg border border-border-strong bg-surface px-3 text-[13px] focus:border-brand focus:outline-none focus:ring-4 focus:ring-brand/15"
                >
                  {CURRENCIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <div className="mt-3 flex justify-end gap-2">
              <Button type="button" variant="ghost" size="sm" onClick={() => setShowAdd(false)}>
                Cancel
              </Button>
              <Button type="submit" size="sm" disabled={saving}>
                {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
                {saving ? "Saving…" : "Save account"}
              </Button>
            </div>
          </form>
        )}

        {loading ? (
          <p className="flex items-center gap-2 px-5 py-6 text-[13px] text-zinc-500">
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Loading accounts…
          </p>
        ) : accounts.length === 0 ? (
          <div className="px-5 py-10 text-center">
            <p className="font-display text-[16px] font-semibold">No subscription accounts yet</p>
            <p className="mx-auto mt-1 max-w-sm text-[12.5px] leading-5 text-zinc-500">
              Add one here, or browse to an account page with the extension installed and choose “Add account”.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-border">
            {accounts.map((account) => (
              <li key={account.id} className="flex flex-wrap items-center gap-3 px-5 py-4">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-[13.5px] font-semibold">{account.serviceName}</p>
                    <span className={cn("rounded-full border px-2 py-0.5 text-[10px] font-semibold capitalize", statusTone(account.status))}>
                      {account.status}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate font-mono text-[11px] text-zinc-400">{account.domain}</p>
                  <p className="mt-1 text-[11.5px] text-zinc-500">
                    {[account.accountEmail, account.planName, account.price ? `${account.currency} ${account.price}` : null]
                      .filter(Boolean)
                      .join(" · ") || "No plan details"}
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  {account.status !== "cancelled" && (
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={busyId === account.id}
                      onClick={() => void cancelWithAgent(account)}
                    >
                      {busyId === account.id ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                      ) : (
                        <Play className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      Cancel with agent
                    </Button>
                  )}
                  <Button
                    size="icon"
                    variant="ghost"
                    aria-label={`Remove ${account.serviceName}`}
                    disabled={busyId === account.id}
                    onClick={() => void deleteAccount(account)}
                  >
                    <Trash2 className="h-4 w-4 text-zinc-400" aria-hidden="true" />
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
