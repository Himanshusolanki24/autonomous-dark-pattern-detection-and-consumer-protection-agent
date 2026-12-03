import {
  AlertTriangle,
  ArrowDown,
  Ban,
  Check,
  Circle,
  Fingerprint,
  Hand,
  Lock,
  MousePointerClick,
  Play,
  Search,
  Shield,
  ShieldCheck,
  SlidersHorizontal,
  Square,
  Timer,
  Type,
  Wallet,
} from "lucide-react";
import { cn } from "@/lib/utils";
import styles from "./AiLanding.module.css";

/* =============================================================================
   Product mockups. Everything here is drawn with HTML and CSS — no screenshots,
   no borrowed UI. They mirror the real TrapKiller surfaces closely enough to
   explain the product, with fictional demo data.
   ============================================================================= */

function WindowChrome({ url, children }: { url: string; children: React.ReactNode }) {
  return (
    <div className={cn("overflow-hidden", styles.window)}>
      <div
        className={cn(
          "flex h-8 items-center gap-2 border-b border-white/[0.07] px-3 sm:h-9 sm:gap-3",
          styles.windowChrome
        )}
      >
        <span className="flex gap-1.5" aria-hidden="true">
          <span className="h-2 w-2 rounded-full bg-white/15" />
          <span className="h-2 w-2 rounded-full bg-white/10" />
          <span className="h-2 w-2 rounded-full bg-white/[0.07]" />
        </span>
        <span className="mx-auto flex h-5 w-full max-w-[280px] items-center justify-center gap-1.5 rounded-md border border-white/[0.05] bg-black/30 px-2 font-mono text-[8px] text-white/35 sm:text-[9px]">
          <Lock className="h-2.5 w-2.5" aria-hidden="true" />
          {url}
        </span>
        <span className="w-8" aria-hidden="true" />
      </div>
      {children}
    </div>
  );
}

function MockBadge({ children }: { children: React.ReactNode }) {
  return (
    <span className="absolute -top-[7px] left-2.5 rounded-[3px] bg-[#ffd54a] px-1.5 py-[3px] text-[6px] font-bold uppercase leading-none tracking-wide text-[#111827] sm:text-[7.5px]">
      {children}
    </span>
  );
}

export function BrowserPreview({ compact = false }: { compact?: boolean }) {
  return (
    <div className={cn("mx-auto w-full", compact ? "max-w-[980px]" : "max-w-[1160px]")}>
      <WindowChrome url="streamvault.app/account">
        <div className="relative bg-[#070a0f] px-3 pb-5 pt-3 sm:px-6 sm:pb-7 sm:pt-5">
          <div className="flex items-center justify-between border-b border-white/[0.06] pb-3 text-[8px] text-white/45 sm:text-[10px]">
            <span className="flex items-center gap-1.5 text-[10px] font-bold tracking-tight text-white sm:text-[12px]">
              <Play className="h-3 w-3 fill-[#ff2d6f] text-[#ff2d6f]" aria-hidden="true" />
              Stream<span className="text-[#ff2d6f]">Vault</span>
            </span>
            <span className="hidden items-center gap-4 sm:flex">
              <span>Home</span>
              <span>My List</span>
              <span>Browse</span>
              <span className="text-white">Account</span>
            </span>
            <span className="flex h-5 w-5 items-center justify-center rounded-md bg-gradient-to-br from-[#ff2d6f] to-[#7c3aed] text-[8px] font-bold text-white sm:h-6 sm:w-6">
              D
            </span>
          </div>

          <div className="mt-4 sm:mt-6">
            <p className="text-[13px] font-semibold tracking-tight text-white sm:text-[20px]">
              Account &amp; Membership
            </p>
            <p className="mt-1 text-[7.5px] text-white/35 sm:text-[9.5px]">
              Signed in as demo.user@streamvault.app · Member since Jan 2024
            </p>
          </div>

          <div className="relative mt-4 rounded-lg border border-amber-300/45 bg-[#0b0f16] p-3 sm:mt-5 sm:p-5">
            <MockBadge>Forced continuity</MockBadge>
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="inline-flex rounded bg-[#ff2d6f] px-1.5 py-0.5 text-[5.5px] font-bold uppercase tracking-wide text-white sm:text-[7.5px]">
                  Premium 4K · UHD
                </span>
                <p className="mt-2 text-[15px] font-semibold text-white sm:text-[24px]">
                  ₹649 <span className="text-[7px] font-normal text-white/35 sm:text-[9px]">/month</span>
                </p>
              </div>
              <div className="text-right">
                <p className="text-[6.5px] text-white/35 sm:text-[8px]">Next payment</p>
                <p className="mt-0.5 text-[8px] font-medium text-white sm:text-[10px]">16 Sep 2026</p>
              </div>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-x-5 gap-y-2 border-t border-white/[0.07] pt-3 text-[6.5px] sm:text-[8.5px]">
              <div>
                <p className="text-white/30">Plan</p>
                <p className="mt-0.5 text-white/75">Premium — 4 screens, 4K + HDR</p>
              </div>
              <div>
                <p className="text-white/30">Payment method</p>
                <p className="mt-0.5 text-white/75">Visa ···· 4291</p>
              </div>
              <div>
                <p className="text-white/30">Billing</p>
                <p className="mt-0.5 text-[#ff8fa8]">Renews automatically every month</p>
              </div>
              <div>
                <p className="text-white/30">Status</p>
                <p className="mt-0.5 text-[#6ee7b7]">Active</p>
              </div>
            </div>
            <div className="mt-3 flex items-start gap-1.5 rounded border border-amber-300/20 bg-amber-300/[0.05] px-2 py-1.5 text-[6.5px] leading-relaxed text-amber-200/80 sm:text-[8px]">
              <AlertTriangle className="mt-px h-2.5 w-2.5 shrink-0" aria-hidden="true" />
              Your subscription renews automatically on 16 Sep 2026 and you will be charged ₹649 unless you cancel before
              then.
            </div>
          </div>

          <div className="relative mt-3 rounded-lg border border-amber-300/45 bg-[#0b0f16] p-3 sm:p-5">
            <MockBadge>Confirmshaming</MockBadge>
            <div className="flex items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="text-[10px] font-semibold text-white sm:text-[13px]">Manage membership</p>
                <p className="mt-1 hidden text-[8px] text-white/35 sm:block sm:text-[9px]">
                  Update your plan, payment details, or membership status.
                </p>
                <p className="mt-3 inline-block border-t border-white/15 pt-1.5 text-[6.5px] text-white/35 sm:text-[8.5px]">
                  Cancel subscription
                </p>
              </div>
              <button
                type="button"
                tabIndex={-1}
                className="shrink-0 rounded-md bg-gradient-to-r from-[#e11d48] to-[#7c3aed] px-2.5 py-1.5 text-[6.5px] font-semibold text-white shadow-lg sm:px-4 sm:py-2 sm:text-[9px]"
              >
                Keep my benefits
              </button>
            </div>
          </div>
        </div>
      </WindowChrome>
    </div>
  );
}

const FINDINGS = [
  {
    label: "Forced continuity",
    severity: "High",
    phrase: "Renews automatically every month",
    rule: "forced-continuity.auto-renew",
    note: "Renewal terms appear after the plan is chosen, not before.",
  },
  {
    label: "Confirmshaming",
    severity: "High",
    phrase: "Keep my benefits",
    rule: "confirmshaming.keep-benefits",
    note: "The decline option is styled as the primary action.",
  },
  {
    label: "False urgency",
    severity: "Medium",
    phrase: "Only 2 seats left",
    rule: "false-urgency.stock-counter",
    note: "The counter is not tied to real inventory.",
  },
];

export function DetectionPreview() {
  return (
    <div className={cn("mx-auto w-full max-w-[1120px] overflow-hidden", styles.window)}>
      <WindowChrome url="streamvault.app/account">
        <div className="grid bg-[#070a0f] md:grid-cols-[1fr_348px]">
          {/* The page, with the flagged regions marked */}
          <div className="relative min-w-0 px-4 py-4 sm:px-6 sm:py-5">
            <div className="flex items-center justify-between border-b border-white/[0.06] pb-3">
              <span className="flex items-center gap-1.5 text-[11px] font-bold tracking-tight text-white sm:text-[13px]">
                <Play className="h-3 w-3 fill-[#ff2d6f] text-[#ff2d6f]" aria-hidden="true" />
                Stream<span className="text-[#ff2d6f]">Vault</span>
              </span>
              <span className="hidden items-center gap-4 text-[8px] text-white/35 sm:flex sm:text-[9px]">
                <span>Home</span>
                <span>My List</span>
                <span className="text-white">Account</span>
              </span>
              <span className="flex h-5 w-5 items-center justify-center rounded-md bg-gradient-to-br from-[#ff2d6f] to-[#7c3aed] text-[8px] font-bold text-white">
                D
              </span>
            </div>

            <p className="mt-4 text-[13px] font-semibold tracking-tight text-white sm:text-[16px]">
              Account &amp; Membership
            </p>
            <p className="mt-1 text-[7.5px] text-white/30 sm:text-[9px]">
              Signed in as demo.user@streamvault.app · Member since Jan 2024
            </p>

            <div className="relative mt-4 rounded-md border border-amber-300/40 bg-[#0b0f16] p-3 sm:p-4">
              <MockBadge>Forced continuity</MockBadge>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[13px] font-semibold text-white sm:text-[17px]">
                    ₹649 <span className="text-[7px] font-normal text-white/30 sm:text-[9px]">/month</span>
                  </p>
                  <p className="mt-1 text-[7px] text-white/35 sm:text-[8.5px]">Premium · 4 screens · 4K + HDR</p>
                </div>
                <div className="text-right">
                  <p className="text-[6.5px] text-white/30 sm:text-[8px]">Next payment</p>
                  <p className="mt-0.5 text-[8px] font-medium text-white sm:text-[9.5px]">16 Sep 2026</p>
                </div>
              </div>
              <p className="mt-2.5 border-t border-white/[0.06] pt-2 text-[7px] text-[#ff8fa8]/80 sm:text-[8.5px]">
                Renews automatically every month. Cancel anytime before 16 Sep 2026.
              </p>
            </div>

            <div className="relative mt-2.5 rounded-md border border-amber-300/40 bg-[#0b0f16] px-3 py-3 sm:px-4">
              <MockBadge>Confirmshaming</MockBadge>
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-[9px] font-semibold text-white sm:text-[11.5px]">Manage membership</p>
                  <p className="mt-1 text-[7px] text-white/30 sm:text-[8.5px]">Cancel subscription</p>
                </div>
                <span className="rounded-md bg-gradient-to-r from-[#e11d48] to-[#7c3aed] px-2 py-1.5 text-[6.5px] font-semibold text-white sm:text-[8px]">
                  Keep my benefits
                </span>
              </div>
            </div>

            <div className="relative mt-2.5 rounded-md border border-amber-300/30 bg-[#0b0f16] px-3 py-2.5 sm:px-4">
              <MockBadge>False urgency</MockBadge>
              <div className="flex items-center justify-between gap-3 text-[7px] sm:text-[8.5px]">
                <span className="text-white/40">Premium 4K · UHD</span>
                <span className="font-medium text-[#ffb4c8]">Only 2 seats left · 04:12</span>
              </div>
            </div>
          </div>

          {/* Evidence drawer */}
          <div className="border-t border-white/[0.08] bg-[#0b0f14] md:flex md:flex-col md:border-l md:border-t-0">
            <div className="flex h-11 items-center gap-2 border-b border-white/[0.07] px-3.5">
              <span className="flex h-5 w-5 items-center justify-center rounded bg-[#ffd54a]">
                <Shield className="h-3 w-3 text-[#111827]" aria-hidden="true" />
              </span>
              <p className="text-[10px] font-semibold text-white">Findings</p>
              <span className="rounded-full bg-white/[0.06] px-1.5 py-0.5 font-mono text-[7px] text-white/45">3</span>
              <span className="ml-auto font-mono text-[6.5px] uppercase tracking-[0.14em] text-white/25">Local scan</span>
            </div>

            <ul className="divide-y divide-white/[0.05]">
              {FINDINGS.map((finding, i) => (
                <li key={finding.rule} className={cn("px-3.5 py-3", i === 0 && "bg-white/[0.015]")}>
                  <div className="flex items-center gap-2">
                    <span className="rounded-[3px] bg-[#ffd54a] px-1.5 py-0.5 text-[6px] font-bold uppercase tracking-wide text-[#111827]">
                      {finding.label}
                    </span>
                    <span
                      className={cn(
                        "rounded-full px-1.5 py-0.5 text-[6px] font-semibold",
                        finding.severity === "High"
                          ? "bg-rose-300/10 text-rose-200/80"
                          : "bg-amber-300/10 text-amber-200/80"
                      )}
                    >
                      {finding.severity}
                    </span>
                  </div>
                  <p className="mt-2 text-[8.5px] leading-snug text-white/65">“{finding.phrase}”</p>
                  <p className="mt-1 text-[7.5px] leading-relaxed text-white/40">{finding.note}</p>
                  <p className="mt-1.5 font-mono text-[6px] text-white/20">rule · {finding.rule}</p>
                </li>
              ))}
            </ul>

            <div className="mt-auto flex items-center gap-2 border-t border-white/[0.06] px-3.5 py-2.5 text-[7px] text-white/30">
              <Search className="h-2.5 w-2.5" aria-hidden="true" />
              Scanned on this device · nothing uploaded
            </div>
          </div>
        </div>
      </WindowChrome>
    </div>
  );
}

const APPROVAL_EVENTS = [
  { label: "PERCEPTION", text: "Perceived StreamVault — Confirm cancellation", time: "11:18 PM" },
  { label: "DETECTION", text: "Found 2 more patterns on this step", time: "11:18 PM" },
  { label: "PLANNING", text: "Click “Yes, cancel my subscription”", time: "11:18 PM" },
  { label: "GATE", text: "Final click held for your approval", time: "11:18 PM" },
];

/**
 * The approval gate in context: the real page on the left, the extension's side
 * panel docked on the right. This is the single most important product moment,
 * so it gets the wide stage instead of a floating panel.
 */
export function ApprovalPreview() {
  return (
    <div className={cn("mx-auto w-full max-w-[1120px] overflow-hidden", styles.window)}>
      <div
        className={cn(
          "flex h-9 items-center gap-2 border-b border-white/[0.07] px-3 sm:h-10 sm:gap-3",
          styles.windowChrome
        )}
      >
        <span className="flex gap-1.5" aria-hidden="true">
          <span className="h-2 w-2 rounded-full bg-white/15" />
          <span className="h-2 w-2 rounded-full bg-white/10" />
          <span className="h-2 w-2 rounded-full bg-white/[0.07]" />
        </span>
        <span className="mx-auto flex h-5 w-full max-w-[340px] items-center justify-center gap-1.5 rounded-md border border-white/[0.05] bg-black/30 px-2 font-mono text-[8px] text-white/35 sm:text-[9px]">
          <Lock className="h-2.5 w-2.5" aria-hidden="true" />
          streamvault.app/account/cancel
        </span>
        <span className="w-10" aria-hidden="true" />
      </div>

      <div className="grid bg-[#070a0f] md:grid-cols-[1fr_326px]">
        {/* The page being acted on */}
        <div className="relative min-w-0 px-4 py-4 sm:px-7 sm:py-6">
          <div className="flex items-center justify-between border-b border-white/[0.06] pb-3 text-[8px] text-white/40 sm:text-[9px]">
            <span className="flex items-center gap-1.5 text-[11px] font-bold tracking-tight text-white sm:text-[13px]">
              <Play className="h-3 w-3 fill-[#ff2d6f] text-[#ff2d6f]" aria-hidden="true" />
              Stream<span className="text-[#ff2d6f]">Vault</span>
            </span>
            <span className="hidden items-center gap-4 sm:flex">
              <span>Home</span>
              <span>My List</span>
              <span className="text-white">Account</span>
            </span>
            <span className="flex h-5 w-5 items-center justify-center rounded-md bg-gradient-to-br from-[#ff2d6f] to-[#7c3aed] text-[8px] font-bold text-white">
              D
            </span>
          </div>

          <p className="mt-5 font-mono text-[7px] uppercase tracking-[0.16em] text-white/25">Step 3 of 5</p>
          <p className="mt-2 text-[17px] font-semibold tracking-tight text-white sm:text-[23px]">
            We&apos;re sorry to see you go.
          </p>
          <p className="mt-1.5 max-w-[400px] text-[8px] leading-relaxed text-white/35 sm:text-[10px]">
            Tell us why you&apos;re leaving. This helps us improve Premium for everyone.
          </p>

          <div className="mt-4 space-y-1.5">
            {["Too expensive", "I don't watch enough", "Missing content I want"].map((reason, i) => (
              <div
                key={reason}
                className={cn(
                  "flex items-center gap-2 rounded-md border px-2.5 py-2 text-[8.5px] sm:text-[10px]",
                  i === 0
                    ? "border-white/20 bg-white/[0.05] text-white/80"
                    : "border-white/[0.07] bg-white/[0.015] text-white/40"
                )}
              >
                <span
                  className={cn(
                    "flex h-2.5 w-2.5 items-center justify-center rounded-full border",
                    i === 0 ? "border-[#ff2d6f]" : "border-white/25"
                  )}
                >
                  {i === 0 ? <span className="h-1.5 w-1.5 rounded-full bg-[#ff2d6f]" /> : null}
                </span>
                {reason}
              </div>
            ))}
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <button
              type="button"
              tabIndex={-1}
              className="rounded-md bg-gradient-to-r from-[#e11d48] to-[#7c3aed] px-3 py-2 text-[8.5px] font-semibold text-white shadow-lg sm:text-[10px]"
            >
              Continue cancellation
            </button>
            <button
              type="button"
              tabIndex={-1}
              className="rounded-md border border-white/10 px-3 py-2 text-[8.5px] text-white/45 sm:text-[10px]"
            >
              Keep my benefits
            </button>
          </div>

          <p className="mt-3 text-[7px] leading-relaxed text-white/25 sm:text-[8px]">
            By continuing, your Premium benefits end immediately. You will lose access to 4K streaming and downloads.
          </p>

          <div className="mt-4 rounded-md border border-dashed border-amber-300/25 bg-amber-300/[0.03] px-2.5 py-2 text-[7px] leading-relaxed text-amber-200/60 sm:text-[8px]">
            <span className="font-mono uppercase tracking-[0.14em] text-amber-300/70">TrapKiller · 2 patterns</span>
            <p className="mt-1">Confirmshaming on “Keep my benefits” · forced continuity in the renewal notice</p>
          </div>
        </div>

        {/* The docked side panel */}
        <div className="border-t border-white/[0.08] bg-[#0b1220] md:border-l md:border-t-0">
          <div className="flex h-12 items-center gap-2 border-b border-white/[0.07] px-3.5">
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#ffd54a]">
              <Shield className="h-3.5 w-3.5 text-[#111827]" aria-hidden="true" />
            </span>
            <div>
              <p className="text-[10px] font-bold leading-none text-white">TrapKiller</p>
              <p className="mt-1 font-mono text-[6.5px] uppercase tracking-[0.16em] text-white/30">Side panel</p>
            </div>
            <span className="ml-auto flex h-6 w-6 items-center justify-center rounded-md border border-white/10 text-white/40">
              <SlidersHorizontal className="h-3 w-3" aria-hidden="true" />
            </span>
          </div>

          <div className="grid grid-cols-3 border-b border-white/[0.07] text-[8px] font-semibold text-white/30">
            <span className="border-b-2 border-[#ffd54a] py-2 text-center text-white">Agent</span>
            <span className="py-2 text-center">Accounts</span>
            <span className="py-2 text-center">Settings</span>
          </div>

          <div className="bg-[#f5f6f8] px-3.5 py-3.5 text-[#0b1220]">
            <div className="flex items-center justify-between">
              <p className="font-mono text-[7px] uppercase tracking-[0.14em] text-[#667085]">Cancellation</p>
              <span className="rounded-full bg-amber-100 px-1.5 py-0.5 text-[7px] font-bold text-amber-700">
                Approval required
              </span>
            </div>
            <p className="mt-1.5 text-[15px] font-semibold tracking-tight">StreamVault</p>
            <p className="truncate font-mono text-[7px] text-[#98a2b3]">streamvault.app/account/cancel</p>

            <div className="mt-2.5 h-1 overflow-hidden rounded-full bg-[#e5e8ef]">
              <div className="h-full w-[72%] rounded-full bg-[#4f46e5]" />
            </div>
            <p className="mt-1 text-[7.5px] text-[#667085]">Stage: approval gate</p>

            <div className="mt-2.5 rounded-lg border border-amber-300 bg-amber-50 p-2.5">
              <div className="flex items-center gap-1.5">
                <span className="flex h-4 w-4 items-center justify-center rounded-full bg-amber-400/25 text-amber-700">
                  <Hand className="h-2.5 w-2.5" aria-hidden="true" />
                </span>
                <p className="text-[10px] font-bold text-[#7c2d12]">Your approval is needed</p>
              </div>
              <p className="mt-1.5 text-[8px] leading-relaxed text-[#92400e]">
                Approval required before: click cancellation option: “Yes, cancel my subscription”.
              </p>
              <div className="mt-2 flex gap-1.5">
                <span className="flex-1 rounded-md bg-[#b45309] py-2 text-center text-[8px] font-bold text-white">
                  Approve final click
                </span>
                <span className="flex-1 rounded-md border border-amber-300 bg-white py-2 text-center text-[8px] font-semibold text-[#92400e]">
                  No, stop here
                </span>
              </div>
            </div>

            <div className="mt-2 grid grid-cols-2 gap-1.5 text-[8px] font-semibold">
              <span className="rounded-md border border-[#e5e8ef] bg-white py-2 text-center text-[#344054]">
                Open in web app
              </span>
              <span className="rounded-md border border-[#e5e8ef] bg-white py-2 text-center text-[#b42318]">
                Stop run
              </span>
            </div>

            <p className="mt-3.5 font-mono text-[7px] uppercase tracking-[0.14em] text-[#667085]">Agent activity</p>
            <ul className="mt-1 divide-y divide-[#e9ecf2]">
              {APPROVAL_EVENTS.map((event) => (
                <li key={event.text} className="flex gap-1.5 py-1.5">
                  <span
                    className={cn(
                      "mt-1 h-1 w-1 shrink-0 rounded-full",
                      event.label === "GATE" ? "bg-amber-500" : "bg-[#4f46e5]"
                    )}
                  />
                  <div className="min-w-0">
                    <p className="truncate text-[8px] font-medium text-[#344054]">{event.text}</p>
                    <p className="mt-0.5 font-mono text-[6px] uppercase tracking-[0.12em] text-[#98a2b3]">
                      {event.label} · {event.time}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

const RUNS = [
  { target: "StreamVault", goal: "Cancel subscription", status: "Awaiting approval", tone: "amber", findings: 3, time: "2m ago" },
  { target: "Halo Fitness", goal: "Inspect page", status: "Completed", tone: "green", findings: 5, time: "1h ago" },
  { target: "NewsDaily", goal: "Cancel subscription", status: "Completed", tone: "green", findings: 2, time: "Yesterday" },
  { target: "Cloudbox", goal: "Inspect page", status: "Completed", tone: "green", findings: 4, time: "2d ago" },
  { target: "Parcel+", goal: "Cancel subscription", status: "Stopped", tone: "neutral", findings: 1, time: "3d ago" },
];

export function AuditPreview() {
  return (
    <div className="mx-auto w-full max-w-[1120px]">
      <WindowChrome url="trapkiller.app/runs">
        <div className="bg-[#0a0c0e]">
          <div className="flex items-center gap-3 border-b border-white/[0.07] px-4 py-3 sm:px-6">
            <div>
              <p className="text-[11px] font-semibold text-white sm:text-[13px]">Runs</p>
              <p className="mt-0.5 text-[7px] text-white/35 sm:text-[9px]">Every decision, in order.</p>
            </div>
            <div className="ml-auto flex items-center gap-2 text-white/35">
              <span className="flex h-6 w-[120px] items-center gap-1.5 rounded-md border border-white/[0.08] bg-white/[0.03] px-2 text-[7px] sm:w-[180px] sm:text-[8px]">
                <Search className="h-2.5 w-2.5" aria-hidden="true" />
                Search runs…
              </span>
              <span className="flex h-6 w-6 items-center justify-center rounded-md border border-white/[0.08]">
                <SlidersHorizontal className="h-2.5 w-2.5" aria-hidden="true" />
              </span>
            </div>
          </div>

          <div className="flex gap-4 border-b border-white/[0.06] px-4 text-[8px] font-medium text-white/35 sm:px-6 sm:text-[9px]">
            <span className="border-b border-white py-2 text-white">All runs</span>
            <span className="py-2">Needs approval</span>
            <span className="hidden py-2 sm:inline">Completed</span>
          </div>

          <div className="hidden grid-cols-[1.25fr_1fr_0.9fr_0.5fr_0.5fr] gap-3 border-b border-white/[0.06] px-4 py-2 font-mono text-[6.5px] uppercase tracking-[0.12em] text-white/25 sm:grid sm:px-6">
            <span>Target</span>
            <span>Goal</span>
            <span>Status</span>
            <span>Findings</span>
            <span className="text-right">When</span>
          </div>

          <ul>
            {RUNS.map((run) => (
              <li
                key={run.target}
                className="grid grid-cols-[1.35fr_0.9fr_0.5fr] items-center gap-3 border-b border-white/[0.05] px-4 py-2.5 text-[8px] transition-colors last:border-0 hover:bg-white/[0.025] sm:grid-cols-[1.25fr_1fr_0.9fr_0.5fr_0.5fr] sm:px-6 sm:py-3 sm:text-[9.5px]"
              >
                <span className="flex min-w-0 items-center gap-2">
                  <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded bg-white/[0.06] text-[7px] font-bold text-white/60 sm:h-5 sm:w-5">
                    {run.target.slice(0, 1)}
                  </span>
                  <span className="truncate font-medium text-white/85">{run.target}</span>
                </span>
                <span className="hidden truncate text-white/40 sm:block">{run.goal}</span>
                <span>
                  <span
                    className={cn(
                      "inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[6.5px] font-semibold sm:text-[7.5px]",
                      run.tone === "amber" && "bg-amber-300/10 text-amber-200",
                      run.tone === "green" && "bg-emerald-300/10 text-emerald-200/80",
                      run.tone === "neutral" && "bg-white/[0.06] text-white/45"
                    )}
                  >
                    <span
                      className={cn(
                        "h-1 w-1 rounded-full",
                        run.tone === "amber" && "bg-amber-300",
                        run.tone === "green" && "bg-emerald-300",
                        run.tone === "neutral" && "bg-white/40"
                      )}
                    />
                    {run.status}
                  </span>
                </span>
                <span className="hidden font-mono text-white/45 sm:block">{run.findings}</span>
                <span className="hidden text-right text-[9.5px] text-white/30 sm:block">{run.time}</span>
              </li>
            ))}
          </ul>

          <div className="flex items-center justify-between border-t border-white/[0.06] px-4 py-2.5 text-[7px] text-white/30 sm:px-6 sm:text-[8.5px]">
            <span>5 runs · 1 waiting for a human</span>
            <span className="flex items-center gap-1 text-amber-200/80">
              <Circle className="h-1.5 w-1.5 fill-current" aria-hidden="true" />
              Approval gate active
            </span>
          </div>
        </div>
      </WindowChrome>
    </div>
  );
}

/* ── Feature visuals ─────────────────────────────────────────────────────── */

export type FeatureVisualKind =
  | "patterns"
  | "local"
  | "goals"
  | "evidence"
  | "approval"
  | "proof"
  | "accounts"
  | "stop";

export function FeatureVisual({ kind }: { kind: FeatureVisualKind }) {
  if (kind === "patterns") {
    return (
      <MockStage>
        <div className="w-[210px] space-y-1.5 sm:w-[240px]">
          {[
            ["Confirmshaming", "Keep my benefits"],
            ["False urgency", "Only 2 seats left"],
            ["Roach motel", "Call us to cancel"],
          ].map(([label, phrase], i) => (
            <div
              key={label}
              className={cn(
                "flex items-center gap-2 rounded-md border border-white/[0.08] bg-white/[0.03] px-2 py-1.5",
                i === 1 && "border-amber-300/25 bg-amber-300/[0.04]"
              )}
            >
              <span className="rounded-[3px] bg-[#ffd54a] px-1 py-0.5 text-[5.5px] font-bold uppercase tracking-wide text-[#111827]">
                {label}
              </span>
              <span className="truncate text-[7px] text-white/45">“{phrase}”</span>
            </div>
          ))}
        </div>
      </MockStage>
    );
  }

  if (kind === "local") {
    return (
      <MockStage>
        <div className="relative flex h-[96px] w-[210px] items-center justify-center sm:w-[236px]">
          <span className="absolute inset-0 rounded-full border border-dashed border-white/10" />
          <span className="absolute inset-4 rounded-full border border-white/[0.06]" />
          <div className="relative flex flex-col items-center">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/10 bg-white/[0.05]">
              <ShieldCheck className="h-4 w-4 text-[#ffd54a]" aria-hidden="true" />
            </span>
            <p className="mt-2 text-[7px] font-semibold text-white/70">Scanned on this device</p>
            <p className="mt-0.5 font-mono text-[5.5px] uppercase tracking-[0.14em] text-white/25">No page text uploaded</p>
          </div>
        </div>
      </MockStage>
    );
  }

  if (kind === "goals") {
    return (
      <MockStage>
        <div className="w-[220px] space-y-1.5 sm:w-[250px]">
          {[
            ["Cancel subscription", "Navigate the flow, stop at approval", true],
            ["Inspect this page only", "Read and report. Clicks nothing.", false],
          ].map(([title, copy, active]) => (
            <div
              key={String(title)}
              className={cn(
                "flex items-start gap-2 rounded-md border px-2 py-1.5",
                active ? "border-[#ffd54a]/40 bg-[#ffd54a]/[0.05]" : "border-white/[0.08] bg-white/[0.02]"
              )}
            >
              <span
                className={cn(
                  "mt-0.5 flex h-2.5 w-2.5 items-center justify-center rounded-full border",
                  active ? "border-[#ffd54a] bg-[#ffd54a]" : "border-white/25"
                )}
              >
                {active ? <Check className="h-1.5 w-1.5 text-[#111827]" aria-hidden="true" /> : null}
              </span>
              <span>
                <span className="block text-[7.5px] font-semibold text-white/80">{title}</span>
                <span className="mt-0.5 block text-[6px] text-white/30">{copy}</span>
              </span>
            </div>
          ))}
        </div>
      </MockStage>
    );
  }

  if (kind === "evidence") {
    return (
      <MockStage>
        <div className="w-[220px] rounded-lg border border-white/[0.09] bg-[#0b0d10] p-2.5 sm:w-[250px]">
          <div className="flex items-center justify-between">
            <span className="rounded-[3px] bg-[#ffd54a] px-1.5 py-0.5 text-[5.5px] font-bold uppercase tracking-wide text-[#111827]">
              Confirmshaming
            </span>
            <span className="rounded-full border border-white/10 px-1.5 py-0.5 text-[5px] text-white/35">High</span>
          </div>
          <p className="mt-2 text-[7px] leading-relaxed text-white/55">
            “Keep my benefits” uses loss aversion to make cancelling feel like giving something up.
          </p>
          <p className="mt-2 border-t border-white/[0.06] pt-1.5 font-mono text-[5.5px] text-white/25">
            rule · confirmshaming.keep-benefits
          </p>
        </div>
      </MockStage>
    );
  }

  if (kind === "approval") {
    return (
      <MockStage>
        <div className="relative w-[220px] sm:w-[250px]">
          <span className="absolute -inset-3 rounded-xl border border-dashed border-amber-300/20" />
          <div className="relative rounded-lg border border-amber-300/30 bg-[#15130d] p-2.5">
            <div className="flex items-center gap-1.5">
              <Lock className="h-2.5 w-2.5 text-[#ffd54a]" aria-hidden="true" />
              <span className="text-[6.5px] font-semibold text-amber-100/80">Final action held</span>
            </div>
            <p className="mt-1.5 text-[7px] text-white/40">Click “Yes, cancel my subscription”</p>
            <div className="mt-2 flex gap-1.5">
              <span className="flex-1 rounded bg-[#ffd54a] py-1 text-center text-[6px] font-bold text-[#111827]">
                Approve
              </span>
              <span className="flex-1 rounded border border-white/10 py-1 text-center text-[6px] text-white/50">Reject</span>
            </div>
          </div>
        </div>
      </MockStage>
    );
  }

  if (kind === "proof") {
    return (
      <MockStage>
        <div className="relative w-[210px] overflow-hidden rounded-md border border-white/10 bg-[#0a0c0e] sm:w-[236px]">
          <div className="flex h-3 items-center gap-1 border-b border-white/[0.07] bg-white/[0.03] px-1.5">
            <span className="h-0.5 w-0.5 rounded-full bg-white/20" />
            <span className="h-0.5 w-0.5 rounded-full bg-white/15" />
            <span className="ml-1 h-1 w-10 rounded-full bg-white/[0.06]" />
          </div>
          <div className="space-y-1 p-2">
            <div className="h-1 w-1/3 rounded bg-white/15" />
            <div className="h-1 w-3/4 rounded bg-white/[0.06]" />
            <div className="h-6 rounded border border-white/[0.06] bg-white/[0.02]" />
            <div className="h-1 w-1/2 rounded bg-white/[0.06]" />
          </div>
          <span className="absolute bottom-1.5 right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-emerald-400 text-[#06251a] shadow-lg">
            <Check className="h-2.5 w-2.5" strokeWidth={3} aria-hidden="true" />
          </span>
        </div>
      </MockStage>
    );
  }

  if (kind === "accounts") {
    return (
      <MockStage>
        <div className="w-[220px] space-y-1.5 sm:w-[248px]">
          {[
            ["StreamVault", "Premium · ₹649/mo", "bg-[#ff2d6f]"],
            ["Halo Fitness", "Annual · ₹2,499/yr", "bg-emerald-400"],
            ["Cloudbox", "Pro · ₹399/mo", "bg-sky-400"],
          ].map(([name, plan, dot]) => (
            <div
              key={String(name)}
              className="flex items-center gap-2 rounded-md border border-white/[0.07] bg-white/[0.025] px-2 py-1.5"
            >
              <span className={cn("h-1.5 w-1.5 rounded-full", dot)} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[7px] font-semibold text-white/75">{name}</span>
                <span className="block truncate text-[5.5px] text-white/30">{plan}</span>
              </span>
              <Wallet className="h-2.5 w-2.5 text-white/20" aria-hidden="true" />
            </div>
          ))}
        </div>
      </MockStage>
    );
  }

  return (
    <MockStage>
      <div className="w-[210px] rounded-lg border border-white/[0.08] bg-white/[0.02] p-2.5 sm:w-[238px]">
        <div className="flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-red-400/80" />
          <span className="text-[6.5px] font-semibold text-white/60">Run cancelled</span>
          <span className="ml-auto font-mono text-[5px] text-white/20">11:19 PM</span>
        </div>
        <p className="mt-1.5 text-[6.5px] leading-relaxed text-white/30">
          The browser was released and the account lock cleared. Nothing irreversible happened.
        </p>
        <div className="mt-2 flex items-center gap-1.5 rounded border border-white/[0.06] bg-white/[0.02] px-1.5 py-1">
          <Square className="h-2 w-2 text-red-300/70" aria-hidden="true" />
          <span className="text-[5.5px] text-white/35">Stop run</span>
          <span className="ml-auto rounded bg-white/[0.05] px-1 py-0.5 text-[5px] text-white/25">Safe</span>
        </div>
      </div>
    </MockStage>
  );
}

function MockStage({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex h-[150px] items-center justify-center overflow-hidden rounded-lg border border-white/[0.06] bg-[#0a0c0e] sm:h-[168px]">
      <div className={cn("absolute inset-0 opacity-[0.18]", styles.dotGrid)} aria-hidden="true" />
      <div className="absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-white/[0.045] to-transparent" aria-hidden="true" />
      <div className="relative">{children}</div>
    </div>
  );
}

/* ── Guardrail panels ───────────────────────────────────────────────────── */

export function BoundedActions() {
  const actions = [
    { icon: MousePointerClick, name: "click", note: "one element, one time" },
    { icon: Type, name: "type", note: "declared fields only" },
    { icon: ArrowDown, name: "scroll", note: "reveal the page" },
    { icon: Timer, name: "wait", note: "bounded timeouts" },
  ];

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-white/[0.07] px-5 py-3">
        <div className="flex items-center gap-2">
          <Ban className="h-3.5 w-3.5 text-[#ffd54a]" aria-hidden="true" />
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/45">allowed.ts</span>
        </div>
        <span className="rounded-full border border-emerald-300/20 bg-emerald-300/[0.06] px-2 py-0.5 font-mono text-[7px] text-emerald-200/70">
          4 primitives
        </span>
      </div>
      <div className="flex-1 p-6">
        <div className="space-y-2.5">
          {actions.map((action) => (
            <div key={action.name} className="flex items-center gap-3">
              <span className="flex h-7 w-7 items-center justify-center rounded-md border border-white/[0.08] bg-white/[0.03]">
                <action.icon className="h-3 w-3 text-white/55" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="font-mono text-[11.5px] text-white/80">{action.name}()</p>
                <p className="text-[8px] text-white/30">{action.note}</p>
              </div>
              <Check className="ml-auto h-3 w-3 text-emerald-300/60" aria-hidden="true" />
            </div>
          ))}
          <div className="flex items-center gap-3 rounded-md border border-dashed border-white/[0.07] px-3 py-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-md border border-white/[0.05]">
              <Ban className="h-2.5 w-2.5 text-white/25" aria-hidden="true" />
            </span>
            <p className="text-[8px] text-white/25">Everything else is denied by default.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function NetworkIsolation() {
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-white/[0.07] px-5 py-3">
        <div className="flex items-center gap-2">
          <Fingerprint className="h-3.5 w-3.5 text-[#ffd54a]" aria-hidden="true" />
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/45">network.guard</span>
        </div>
        <span className="rounded-full border border-white/10 px-2 py-0.5 font-mono text-[7px] text-white/35">SSRF</span>
      </div>
      <div className="flex-1 p-6">
        <div className="space-y-2 font-mono text-[10px] leading-relaxed">
          <p className="text-white/30"># resolve before navigation</p>
          <p className="text-white/60">
            host <span className="text-[#ffd54a]">→</span> public IP only
          </p>
          <p className="text-white/60">
            deny <span className="text-red-300/70">10.0.0.0/8</span>
          </p>
          <p className="text-white/60">
            deny <span className="text-red-300/70">169.254.169.254</span>
          </p>
          <p className="text-white/60">
            deny <span className="text-red-300/70">::1</span>
          </p>
          <p className="text-white/60">
            deny <span className="text-red-300/70">0.0.0.0/8</span>
          </p>
          <p className="text-white/60">
            allow <span className="text-emerald-200/60">https</span> <span className="text-white/25">·</span>{" "}
            <span className="text-emerald-200/60">http</span> <span className="text-white/25">localhost only</span>
          </p>
          <div className="mt-3 flex items-center gap-2 rounded border border-emerald-300/15 bg-emerald-300/[0.04] px-2 py-1.5">
            <Lock className="h-2.5 w-2.5 text-emerald-300/70" aria-hidden="true" />
            <span className="text-[8.5px] text-emerald-200/60">Cloud metadata endpoints blocked</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* Small helpers used by the page header chips. */
export function LiveChip() {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 text-[9.5px] text-white/45">
      <span className="relative flex h-1.5 w-1.5">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-40" />
        <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
      </span>
      Human approval required
    </span>
  );
}
