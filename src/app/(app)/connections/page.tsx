"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Copy, Plus, Trash2 } from "lucide-react";
import { EXTENSION } from "@/components/site/links";
import { PageHeader } from "@/components/ui/case";
import { Button } from "@/components/ui/button";
import { Glow } from "@/components/ui/glow";
import { ApiError } from "@/lib/api";
import { startCancellation } from "@/lib/services/taskService";
import {
  addSubscription,
  fetchSubscriptions,
  removeSubscription,
  type SubscriptionAccount,
} from "@/lib/services/subscriptionService";
import { createPairingCode, type PairingCode } from "@/lib/services/authService";
import { cn } from "@/lib/utils";

const SYMBOL: Record<string, string> = { INR: "₹", USD: "$", EUR: "€", GBP: "£" };

const FIELD =
  "mt-1.5 block h-12 w-full rounded-2xl border border-border-strong bg-transparent px-4 font-normal placeholder:text-zinc-400 focus:border-brand focus:outline-none focus:ring-4 focus:ring-brand/15";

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

export default function ConnectionsPage() {
  const router = useRouter();
  const [accounts, setAccounts] = useState<SubscriptionAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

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
      setAccounts(await fetchSubscriptions());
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

  const field = (key: keyof typeof EMPTY_FORM) => ({
    value: form[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setForm({ ...form, [key]: e.target.value }),
    className: FIELD,
  });

  return (
    <div className="space-y-3.5">
      <PageHeader title="Subscriptions" lede="Everything you pay for, in one place. Pick one and leave it.">
        <Button size="lg" onClick={() => setShowAdd((open) => !open)} aria-expanded={showAdd}>
          <Plus size={18} className={cn("transition-transform duration-300", showAdd && "rotate-45")} aria-hidden="true" />
          {showAdd ? "Close" : "Add subscription"}
        </Button>
      </PageHeader>

      {error && (
        <p role="alert" className="rounded-2xl bg-danger-soft px-5 py-3.5 text-red-700">
          {error}
        </p>
      )}

      <AnimatePresence initial={false}>
        {showAdd && (
          <motion.form
            onSubmit={submitAccount}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ type: "spring", stiffness: 260, damping: 30 }}
            className="panel overflow-hidden"
          >
            <div className="grid gap-4 p-6 sm:grid-cols-2">
              <label className="font-semibold">
                Service
                <input {...field("serviceName")} required maxLength={120} placeholder="Netflix" autoFocus />
              </label>
              <label className="font-semibold">
                Account page
                <input {...field("accountUrl")} required type="url" placeholder="https://www.netflix.com/account" />
              </label>
              <label className="font-semibold">
                Plan <span className="font-normal text-zinc-500">(optional)</span>
                <input {...field("planName")} maxLength={120} placeholder="Premium" />
              </label>
              <div className="grid grid-cols-[1fr_110px] gap-3">
                <label className="font-semibold">
                  Price <span className="font-normal text-zinc-500">(optional)</span>
                  <input {...field("price")} maxLength={40} inputMode="decimal" placeholder="649" />
                </label>
                <label className="font-semibold">
                  Currency
                  <select {...field("currency")}>
                    {["INR", "USD", "EUR", "GBP"].map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                </label>
              </div>
              <div className="sm:col-span-2">
                <Button type="submit" size="lg" disabled={saving}>
                  {saving ? "Saving…" : "Save subscription"}
                </Button>
              </div>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {loading ? (
        <div className="panel h-40 animate-pulse" aria-label="Loading" />
      ) : accounts.length === 0 ? (
        <div className="panel px-6 py-16 text-center">
          <p className="text-[24px] font-semibold tracking-[-0.03em]">What are you paying for?</p>
          <p className="mx-auto mt-2 max-w-md text-balance text-zinc-500">
            Add the first one here, or open its account page and add it from the extension.
          </p>
        </div>
      ) : (
        <ul className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-3">
          <AnimatePresence initial={false}>
            {accounts.map((account, i) => {
              const off = account.status === "cancelled";
              return (
                <motion.li
                  key={account.id}
                  layout
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0, transition: { type: "spring", stiffness: 190, damping: 24, delay: Math.min(i, 8) * 0.05 } }}
                  exit={{ opacity: 0, scale: 0.92 }}
                >
                  <Glow className="flex h-full flex-col justify-between gap-7 p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h2 className={cn("truncate text-[21px] font-semibold tracking-[-0.03em]", off && "text-zinc-500 line-through decoration-marker decoration-2")}>
                          {account.serviceName}
                        </h2>
                        <p className="truncate text-zinc-500">{account.planName ?? account.domain}</p>
                      </div>
                      {account.price && (
                        <p className={cn("shrink-0 text-[21px] font-semibold tracking-[-0.03em]", off && "text-zinc-500")}>
                          {SYMBOL[account.currency] ?? `${account.currency} `}
                          {Number(account.price) ? Number(account.price).toLocaleString("en-IN") : account.price}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      {off ? (
                        <p className="flex flex-1 items-center gap-2 font-semibold text-brand">
                          <Check size={18} strokeWidth={3} aria-hidden="true" /> Cancelled
                        </p>
                      ) : (
                        <Button className="flex-1" disabled={busyId !== null} onClick={() => void cancelWithAgent(account)}>
                          {busyId === account.id ? "Starting…" : account.status === "cancelling" ? "Try again" : "Cancel it"}
                        </Button>
                      )}
                      <Button
                        variant="outline"
                        size="icon"
                        disabled={busyId !== null}
                        onClick={() => void deleteAccount(account)}
                        aria-label={`Remove ${account.serviceName} from this list`}
                      >
                        <Trash2 size={17} />
                      </Button>
                    </div>
                  </Glow>
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ul>
      )}

      <section className="panel grid gap-8 p-6 sm:p-8 lg:grid-cols-[1.1fr_1fr] lg:items-center">
        <div>
          <h2 className="text-[26px] font-semibold leading-tight tracking-[-0.035em]">Cancel in your own browser</h2>
          <p className="mt-2 max-w-md text-zinc-500">
            The agent on this website uses a browser on our server, which is not signed in to your accounts. The extension
            works in your tab, where you already are. Connect it to share this list.
          </p>
          <a href={EXTENSION} target="_blank" rel="noreferrer" className="mt-4 inline-block font-semibold text-brand hover:underline">
            Get the extension
          </a>
        </div>
        <div className="rounded-[22px] bg-[#101114] p-5">
          {pairing ? (
            <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }}>
              <p className="text-zinc-500">Your one-time code</p>
              <div className="mt-1 flex items-center justify-between gap-3">
                <code className="select-all font-sans text-[34px] font-bold tracking-[-0.01em] text-brand">{splitCode(pairing.code)}</code>
                <Button variant="outline" onClick={() => void copyCode()}>
                  {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
                  {copied ? "Copied" : "Copy"}
                </Button>
              </div>
              <p className="mt-2 text-zinc-500">
                In the extension, open Accounts and settings and paste it. It works until{" "}
                {new Date(pairing.expiresAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}.
              </p>
            </motion.div>
          ) : (
            <>
              <p className="text-zinc-500">Already have it? Connect it with a code that works once, for 5 minutes.</p>
              <Button className="mt-4 w-full" size="lg" variant="outline" disabled={pairingBusy} onClick={() => void makeCode()}>
                {pairingBusy ? "Making a code…" : "Make a connection code"}
              </Button>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
