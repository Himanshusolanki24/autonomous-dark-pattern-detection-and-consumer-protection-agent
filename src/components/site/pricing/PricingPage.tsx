import Link from "next/link";
import { ArrowRight, ArrowUpRight, Check } from "lucide-react";
import {
  EXTENSION,
  PageCTA,
  PageHero,
  PageSection,
  SiteShell,
} from "@/components/site/SiteChrome";
import s from "@/components/site/site.module.css";
import p from "./pricing.module.css";

const PLANS = [
  {
    name: "Free",
    price: "₹0",
    per: "/ forever",
    desc: "Scan any page for manipulative design.",
    features: ["Unlimited page scans", "13 pattern categories", "Cancel in your own browser", "Extension pairing"],
    cta: "Start free",
    href: "/dashboard",
  },
  {
    name: "Day Pass",
    price: "₹149",
    per: "/ 24 hours",
    desc: "Cancel everything you need in one day.",
    features: ["Unlimited cancellations", "Cloud browser access", "Proof export", "Human approval gate"],
    cta: "Create an account",
    href: "/sign-in?new",
    badge: "One-time",
    hot: true,
  },
  {
    name: "Pro",
    price: "₹249",
    per: "/ month",
    desc: "Ongoing protection for active subscribers.",
    features: ["Unlimited cancellations", "Priority browser queue", "Permanent proof archive", "Path memory insights"],
    cta: "Start Pro",
    href: "/sign-in?new",
  },
  {
    name: "B2B & API",
    price: "₹2,499",
    per: "/ month",
    desc: "For fintech, commerce, and compliance teams.",
    features: ["Cancel-for-me API", "Checkout compliance scanner", "Webhooks and SIEM logs", "Dedicated support"],
    cta: "Contact sales",
    href: "https://github.com/Himanshusolanki24/autonomous-dark-pattern-detection-and-consumer-protection-agent/issues/new?title=B2B%20%26%20API%20enquiry",
    external: true,
  },
];

const BARS = [
  { label: "Day Pass × 2", value: "₹298 / year", width: "4%", tone: "amber" },
  { label: "Pro, 12 months", value: "₹2,988 / year", width: "38%", tone: "dim" },
  { label: "One forgotten renewal", value: "₹7,788 / year", width: "100%", tone: "red" },
];

const COMPARE = [
  ["Unlimited page scans", "yes", "yes", "yes", "yes"],
  ["13 pattern categories", "yes", "yes", "yes", "yes"],
  ["Cancel with the extension", "yes", "yes", "yes", "yes"],
  ["Extension pairing", "yes", "yes", "yes", "yes"],
  ["Agent cancellations", "no", "yes", "yes", "yes"],
  ["Cloud browser", "no", "yes", "yes", "yes"],
  ["Human approval gate", "yes", "yes", "yes", "yes"],
  ["Proof export", "no", "yes", "yes", "yes"],
  ["Permanent proof archive", "no", "no", "yes", "yes"],
  ["Priority browser queue", "no", "no", "yes", "yes"],
  ["Path memory insights", "no", "no", "yes", "yes"],
  ["API, webhooks, SIEM", "no", "no", "no", "yes"],
  ["Checkout compliance scanner", "no", "no", "no", "yes"],
];

const FAQ = [
  {
    q: "How does the 24-Hour Day Pass work?",
    a: "You pay once for 24 hours of agent access. The pass ends automatically, there is no recurring billing, and your card is never charged again. You can cancel as many services as you need inside the window.",
  },
  {
    q: "Is there a subscription I have to cancel?",
    a: "The Day Pass is one-time and never renews. Pro is month to month and can be stopped from your account settings. TrapKiller does not hide a cancellation flow behind a phone call.",
  },
  {
    q: "How do I pay?",
    a: "Paid plans are activated after you sign in. No card is collected on this page. The Day Pass is a single charge; Pro is billed monthly until you stop it.",
  },
  {
    q: "Can the agent cancel a service without my permission?",
    a: "Never. By architecture, TrapKiller freezes at the final irreversible step and asks for your explicit approval with the exact action and consequence. Rejecting stops the run.",
  },
  {
    q: "What happens when the Day Pass expires?",
    a: "The agent stops accepting new runs. Your account, audit log, and existing proof links stay available. Nothing auto-renews and no card is charged.",
  },
  {
    q: "Is this legal advice?",
    a: "No. TrapKiller produces evidence and automates a process. It does not provide legal advice or guarantee an outcome with a merchant.",
  },
];

export function PricingPage() {
  return (
    <SiteShell>
      <PageHero
        center
        label="Pricing"
        title={
          <>
            Pay for the exit,
            <br />
            <span className={s.pageTitleMuted}>not the trap.</span>
          </>
        }
        copy="Start free. Cancel what you need today with a one-time pass, or keep protection running month to month. Prices in INR. No card is collected on this page."
        actions={
          <>
            <Link href="/dashboard" className={s.btnPrimary}>
              Start free
              <ArrowRight size={14} strokeWidth={2} aria-hidden="true" />
            </Link>
            <Link href="#plans" className={s.btnGhost}>
              Compare plans
              <ArrowUpRight size={14} strokeWidth={2} aria-hidden="true" />
            </Link>
          </>
        }
        note={["Free to start", "One-time day pass", "Cancel Pro anytime"]}
      />

      <PageSection
        id="plans"
        label="01 / Plans"
        title={
          <>
            Four ways to use it.
            <br />
            None of them trap you.
          </>
        }
        copy="The free tier is a real scanner, not a trial that expires. The Day Pass is for a one-off cleanup. Pro is for people who collect subscriptions. B2B is for teams that need the API."
        link={{ label: "Read the security model", href: "/security" }}
      >
        <div className={p.plans}>
          {PLANS.map((plan) => (
            <div key={plan.name} className={`${p.plan} ${plan.hot ? p.planHot : ""}`}>
              <div className={p.planTop}>
                <span className={p.planName}>{plan.name}</span>
                {plan.badge ? <span className={p.planBadge}>{plan.badge}</span> : null}
              </div>
              <p className={p.planPrice}>
                {plan.price}
                <span className={p.planPer}>{plan.per}</span>
              </p>
              <p className={p.planDesc}>{plan.desc}</p>
              <ul className={p.planList}>
                {plan.features.map((feature) => (
                  <li key={feature} className={p.planItem}>
                    <Check size={11} strokeWidth={2.4} aria-hidden="true" />
                    {feature}
                  </li>
                ))}
              </ul>
              {plan.external ? (
                <a
                  href={plan.href}
                  target="_blank"
                  rel="noreferrer"
                  className={`${p.planCta} ${plan.hot ? p.planCtaPrimary : ""}`}
                >
                  {plan.cta}
                  <ArrowUpRight size={11} strokeWidth={2} aria-hidden="true" />
                </a>
              ) : (
                <Link
                  href={plan.href}
                  className={`${p.planCta} ${plan.hot ? p.planCtaPrimary : ""}`}
                >
                  {plan.cta}
                  <ArrowRight size={11} strokeWidth={2} aria-hidden="true" />
                </Link>
              )}
            </div>
          ))}
        </div>
        <p className={p.planNote}>
          Paid plans are activated after sign-in. The Day Pass never auto-renews.
        </p>
      </PageSection>

      <PageSection
        label="02 / The math"
        title={
          <>
            A forgotten renewal
            <br />
            costs more than the exit.
          </>
        }
        copy="This is not a subscription you have to remember to cancel. It is a small, bounded payment for the day you decide to clean up. The comparison below uses a typical streaming plan."
        link={{ label: "How the pass expires", href: "#questions" }}
      >
        <div className={p.math}>
          <div className={p.mathCopy}>
            <h3>One decision, one charge.</h3>
            <p>
              A single forgotten renewal can cost more than a year of Day Passes. The
              pass exists so you can cancel several services in one sitting and never
              think about the tool again.
            </p>
            <p>
              <b>No auto-debit. No retention call. No second subscription to manage.</b>
            </p>
          </div>
          <div className={p.mathBars}>
            {BARS.map((bar) => (
              <div key={bar.label} className={p.barRow}>
                <span className={p.barLabel}>{bar.label}</span>
                <span className={p.barTrack} aria-hidden="true">
                  <span
                    className={`${p.barFill} ${
                      bar.tone === "amber" ? p.barFillAmber : bar.tone === "red" ? p.barFillRed : ""
                    }`}
                    style={{ width: bar.width }}
                  />
                </span>
                <span
                  className={`${p.barValue} ${
                    bar.tone === "amber" ? p.barValueAmber : bar.tone === "red" ? p.barValueRed : ""
                  }`}
                >
                  {bar.value}
                </span>
              </div>
            ))}
            <p className={p.mathFoot}>
              Illustrative only: assumes a ₹649/month subscription. Your actual price is
              on the merchant&apos;s page.
            </p>
          </div>
        </div>
      </PageSection>

      <PageSection
        label="03 / Compare"
        title={
          <>
            The same agent.
            <br />
            Different capacity.
          </>
        }
        copy="Every plan uses the same detection rules, the same approval gate, and the same audit trail. Paid plans add cancellation capacity, proof retention, and queue priority."
        link={{ label: "See what a run records", href: "/audit" }}
      >
        <div className={p.compareWrap}>
          <table className={p.compare}>
            <thead>
              <tr>
                <th>Feature</th>
                <th>Free</th>
                <th>Day Pass</th>
                <th>Pro</th>
                <th>B2B</th>
              </tr>
            </thead>
            <tbody>
              {COMPARE.map(([feature, free, day, pro, b2b]) => (
                <tr key={feature}>
                  <td>{feature}</td>
                  {[free, day, pro, b2b].map((value, index) => (
                    <td key={index} className={value === "yes" ? p.yes : value === "no" ? p.no : ""}>
                      {value}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </PageSection>

      <PageSection
        id="questions"
        label="04 / Questions"
        title={
          <>
            The short version,
            <br />
            before you start.
          </>
        }
        copy="No hidden renewal, no cancellation maze, and no agent action without your approval. If a question is missing, open an issue on GitHub."
        link={{ label: "Ask a question", href: "https://github.com/Himanshusolanki24/autonomous-dark-pattern-detection-and-consumer-protection-agent/issues", external: true }}
      >
        <div className={p.faq}>
          {FAQ.map((item) => (
            <details key={item.q} className={p.faqItem}>
              <summary className={p.faqSummary}>
                {item.q}
                <span className={p.faqPlus} aria-hidden="true">
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                    <path d="M6 1v10M1 6h10" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
                  </svg>
                </span>
              </summary>
              <p className={p.faqAnswer}>{item.a}</p>
            </details>
          ))}
        </div>
      </PageSection>

      <PageCTA
        title="Start with a scan. Pay only when you need the exit."
        copy="The scanner is free. The Day Pass is one charge. The agent still waits for your approval before anything irreversible happens."
        actions={
          <>
            <Link href="/dashboard" className={s.btnPrimary}>
              Start free
              <ArrowRight size={14} strokeWidth={2} aria-hidden="true" />
            </Link>
            <a href={EXTENSION} target="_blank" rel="noreferrer" className={s.btnGhost}>
              Install the extension
              <ArrowUpRight size={14} strokeWidth={2} aria-hidden="true" />
            </a>
          </>
        }
        note="No card on this page · No auto-renewal on the Day Pass"
      />
    </SiteShell>
  );
}
