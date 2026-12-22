// Pricing: the plans, what forgetting costs, and the page held to its own rules.

import Link from "next/link";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { Close } from "@/components/home/Close";
import { Heading, place } from "@/components/home/Heading";
import { Scrub } from "@/components/home/Scrub";
import { Trail } from "@/components/home/Trail";
import s from "@/components/home/home.module.css";
import { EXTENSION, REPO } from "../links";
import { Page } from "../Page";
import page from "../page.module.css";
import { Forgotten } from "./Forgotten";
import { SelfCheck } from "./SelfCheck";
import { Ticket } from "./Ticket";
import p from "./pricing.module.css";

const PLANS = [
  {
    name: "Free",
    price: "₹0",
    per: "for good",
    desc: "Scan any page and see what it is doing.",
    features: ["Unlimited page scans", "13 pattern categories", "Cancel in your own browser", "Browser extension"],
    cta: "Start free",
    href: "/dashboard",
  },
  {
    name: "Day Pass",
    price: "₹149",
    per: "once, for 24 hours",
    desc: "Clear out everything you forgot about.",
    features: ["Unlimited cancellations", "Cloud browser", "Proof export", "Ends by itself"],
    cta: "Create an account",
    href: "/sign-in?new",
  },
  {
    name: "Pro",
    price: "₹249",
    per: "a month",
    desc: "Keep protection running.",
    features: ["Unlimited cancellations", "Priority browser queue", "Permanent proof archive", "Path memory insights"],
    cta: "Start Pro",
    href: "/sign-in?new",
    lead: true,
  },
  {
    name: "Business and API",
    price: "₹2,499",
    per: "a month",
    desc: "For fintech, commerce and compliance teams.",
    features: ["Cancellation API", "Checkout compliance scanner", "Webhooks and SIEM logs", "Dedicated support"],
    cta: "Contact us",
    href: `${REPO}/issues/new?title=Business%20and%20API%20enquiry`,
    external: true,
  },
];

// From which plan each one is included: 0 is Free, 3 is Business.
const COMPARE: [string, number][] = [
  ["Page scans", 0],
  ["Cancelling with the extension", 0],
  ["Your yes before the last click", 0],
  ["Cancelling on our server", 1],
  ["Cloud browser", 1],
  ["Proof export", 1],
  ["Priority browser queue", 2],
  ["Permanent proof archive", 2],
  ["Path memory insights", 2],
  ["API, webhooks and SIEM logs", 3],
  ["Checkout compliance scanner", 3],
];

const FAQ = [
  {
    q: "What happens when a Day Pass ends?",
    a: "New runs on our server stop. Your account and your records stay, and there is no second charge.",
  },
  {
    q: "How do I stop Pro?",
    a: "On the web, in your account. No phone call, no survey, and no offer on the way out. We could hardly do it any other way.",
  },
  {
    q: "Do I need a paid plan to cancel something?",
    a: "No. The extension cancels in your own browser for free. The paid plans add runs on our server.",
  },
  {
    q: "How do I pay?",
    a: "Paid plans are switched on after you sign in. No card is asked for on this page.",
  },
  {
    q: "Is this legal advice?",
    a: "No. TrapKiller collects evidence and automates a process. It does not give legal advice or guarantee an outcome.",
  },
];

export function PricingPage() {
  return (
    <Page>
      <section className={cn(s.wrap, page.intro, p.hero)}>
        <div>
          <h1 className={s.title}>
            Pay for the exit, not the trap. <span>Scanning is free. The Day Pass ends on its own.</span>
          </h1>
          <div className={s.actions}>
            <Link href="/dashboard" className={s.primary}>
              Start free
            </Link>
            <a href="#compare" className={s.secondary}>
              Compare plans
            </a>
          </div>
        </div>
        <Ticket />
      </section>

      <section id="plans" className={cn(s.wrap, p.plans)} aria-label="Plans">
        <div className={s.plans}>
          {PLANS.map((plan, i) => (
            <div key={plan.name} className={s.plan} data-lead={plan.lead} style={place(i, PLANS.length)}>
              <h2 className={s.planName}>{plan.name}</h2>
              <p className={s.planPrice}>
                {plan.price} <span>{plan.per}</span>
              </p>
              <p className={s.planDesc}>{plan.desc}</p>
              <ul>
                {plan.features.map((feature) => (
                  <li key={feature}>
                    <Check size={14} strokeWidth={2.2} aria-hidden="true" />
                    {feature}
                  </li>
                ))}
              </ul>
              {plan.external ? (
                <a href={plan.href} target="_blank" rel="noreferrer" className={s.secondary}>
                  {plan.cta}
                </a>
              ) : (
                <Link href={plan.href} className={plan.lead ? s.primary : s.secondary}>
                  {plan.cta}
                </Link>
              )}
            </div>
          ))}
        </div>
      </section>

      <Trail>
        <section className={cn(s.wrap, s.section)}>
          <Heading claim="What did forgetting cost?" rest="Think of one subscription you do not use, and move the sliders." />
          <Forgotten />
        </section>

        <section id="compare" className={cn(s.wrap, s.section)}>
          <Heading claim="Side by side." rest="Every plan gets the same checks and the same last word." />
          <Scrub from={0.8} to={0.2}>
            <table className={p.compare}>
              <thead>
                <tr>
                  <th scope="col">
                    <span className={s.srOnly}>Feature</span>
                  </th>
                  {["Free", "Day Pass", "Pro", "Business"].map((name) => (
                    <th key={name} scope="col">
                      {name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {COMPARE.map(([feature, from], row) => (
                  <tr key={feature} style={place(row, COMPARE.length)}>
                    <th scope="row">{feature}</th>
                    {[0, 1, 2, 3].map((plan) => (
                      <td key={plan} data-in={plan >= from || undefined} data-first={plan === from || undefined}>
                        <span className={s.srOnly}>{plan >= from ? "Included" : "Not included"}</span>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </Scrub>
        </section>

        <section className={cn(s.wrap, s.section)}>
          <Heading claim="Hold us to it." rest="A pricing page is where most of these tricks live, so run our checker on ours." />
          <SelfCheck />
        </section>

        <section id="questions" className={cn(s.wrap, s.section, s.faq)}>
          <h2 className={s.heading}>Before you pay</h2>
          <div>
            {FAQ.map((item) => (
              <details key={item.q} className={s.question}>
                <summary>{item.q}</summary>
                <p>{item.a}</p>
              </details>
            ))}
          </div>
        </section>

        <Close title="Start with nothing down.">
          <Link href="/dashboard" className={s.primary}>
            Start free
          </Link>
          <a href={EXTENSION} target="_blank" rel="noreferrer" className={s.secondary}>
            Get the extension
          </a>
        </Close>
      </Trail>
    </Page>
  );
}
