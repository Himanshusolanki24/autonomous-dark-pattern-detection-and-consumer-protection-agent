// =============================================================================
// Landing page.
//
//   One idea: a thread that is knotted when you arrive and straight when you
//   leave. Rose marks a trap, amber marks TrapKiller and the way out.
//   The plan behind it is in docs/design/landing-page.md.
// =============================================================================

import type { CSSProperties } from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { EXTENSION, SiteShell } from "@/components/site/SiteChrome";
import { schibsted, schibstedRupee } from "./font";
import { Film } from "./Film";
import { HeroStage } from "./HeroStage";
import { Layers } from "./Layers";
import { Maze } from "./Maze";
import { Once } from "./Once";
import { OwnBrowser } from "./OwnBrowser";
import { PatternIndex } from "./PatternIndex";
import { Redact } from "./Redact";
import { Roll } from "./Roll";
import { ScanStage } from "./ScanStage";
import { Scrub } from "./Scrub";
import { Taut } from "./Taut";
import { TextCheck } from "./TextCheck";
import { Trail } from "./Trail";
import s from "./home.module.css";
import own from "./own.module.css";

const RECORD = [
  {
    figure: "75.7%",
    copy: "of 642 subscription sites and apps checked by regulators used at least one dark pattern.",
    source: "ICPEN sweep, 2024",
    href: "https://icpen.org/news/1360",
  },
  {
    figure: "13",
    copy: "dark patterns are named and prohibited under India’s consumer protection guidelines.",
    source: "CCPA guidelines, 2023",
    href: "https://pib.gov.in/PressReleasePage.aspx?PRID=1983994",
  },
  {
    figure: "$2.5B",
    copy: "is what Amazon agreed to pay to settle US claims over Prime sign-ups and cancellations.",
    source: "FTC settlement, 2025",
    href: "https://www.pbs.org/newshour/economy/amazon-to-pay-2-5-billion-to-settle-ftc-allegations-it-duped-customers-into-enrolling-in-prime",
  },
];

const RECEIPT = [
  ["Opened account page", "Agent"],
  ["Found cancel link", "Agent"],
  ["Declined 1 month free", "Agent"],
  ["Approved final click", "You"],
  ["Cancelled", "Agent"],
  ["Screenshot saved", "Agent"],
];

/** What an account row holds for someone who signs in with a passkey. */
const RECORD_KEPT: [string, string][] = [
  ["Email", "you@example.com"],
  ["Password", "None"],
  ["Public key", "pQECAyYgASFYIPk2v…"],
  ["Recovery code", "Scrambled"],
];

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
    features: ["Unlimited cancellations", "Cloud browser", "Proof export", "Does not renew"],
    cta: "Get a Day Pass",
    href: "/pricing",
  },
  {
    name: "Pro",
    price: "₹249",
    per: "a month",
    desc: "Keep protection running.",
    features: ["Unlimited cancellations", "Priority browser queue", "Permanent proof archive", "Path memory insights"],
    cta: "Start Pro",
    href: "/pricing",
    lead: true,
  },
  {
    name: "Business and API",
    price: "₹2,499",
    per: "a month",
    desc: "For fintech, commerce and compliance teams.",
    features: ["Cancellation API", "Checkout compliance scanner", "Webhooks and SIEM logs", "Dedicated support"],
    cta: "See business plan",
    href: "/pricing",
  },
];

const FAQ = [
  {
    q: "Does TrapKiller cancel the subscription for me?",
    a: "It does everything up to the last click: finding the page and turning down the offers. You approve that click, and then it presses the button.",
  },
  {
    q: "What leaves my browser?",
    a: "With the extension, nothing about the page: it checks and cancels in your own browser. If it gets stuck, it can send the button names, after showing you the list. The scanner on this website is different: it opens the link you give it on our server.",
  },
  {
    q: "Do I have to give you a password?",
    a: "No. You can check pages and cancel with the extension without an account. If you make one, a passkey signs you in with your face, fingerprint or device PIN. A password is optional.",
  },
  {
    q: "Which sites work?",
    a: "Sites that let you cancel on the web. If a company only accepts cancellations by phone or in person, TrapKiller cannot do it for you.",
  },
  {
    q: "How long are screenshots kept?",
    a: "Seven days by default, then they are deleted automatically.",
  },
  {
    q: "Is this legal advice?",
    a: "No. TrapKiller collects evidence and automates a process. It does not give legal advice or guarantee an outcome.",
  },
];

/** Lets the stylesheet stagger a piece by its place in the row. */
const place = (i: number, n: number) => ({ "--i": i, "--n": n }) as CSSProperties;

/** A heading in two voices: the claim, then the explanation, lit word by word. */
function Heading({ claim, rest }: { claim: string; rest: string }) {
  const words = rest.split(" ");
  return (
    <Scrub from={0.92} to={0.5}>
      <h2 className={s.heading}>
        {claim}{" "}
        {words.map((word, i) => (
          <span key={i} className={s.word} style={place(i, words.length)}>
            {word}
            {i < words.length - 1 ? " " : ""}
          </span>
        ))}
      </h2>
    </Scrub>
  );
}

export function HomePage() {
  return (
    <SiteShell className={cn(s.page, schibsted.variable, schibstedRupee.variable)}>
      <HeroStage>
        <h1 id="home-title" className={s.title}>
          Leaving should be as easy as joining.{" "}
          <span>TrapKiller spots the tricks, walks you to the exit, and waits for your yes.</span>
        </h1>
        <div className={s.actions}>
          <a href="#try" className={s.primary}>
            Try it on your text
          </a>
          <a href={EXTENSION} target="_blank" rel="noreferrer" className={s.secondary}>
            Get the extension
          </a>
        </div>
      </HeroStage>

      <Trail>
        <section id="try" className={cn(s.wrap, s.section)}>
          <Heading
            claim="Got a suspicious offer?"
            rest="Paste it here and see the tricks. No account, and the text stays in your browser."
          />
          <TextCheck />
          <p className={s.after}>
            Want this on the sites you use?{" "}
            <a href={EXTENSION} target="_blank" rel="noreferrer" className={s.textLink}>
              Get the extension
            </a>
            . In India, you can report a dark pattern to the{" "}
            <a href="https://consumerhelpline.gov.in" target="_blank" rel="noreferrer" className={s.textLink}>
              National Consumer Helpline
            </a>{" "}
            on 1915.
          </p>
        </section>

        <section id="private" className={cn(s.wrap, s.section)}>
          <Heading
            claim="It works where you are signed in."
            rest="The extension cancels in your own tab, so we never need your login. Press Start and try to leave."
          />
          <OwnBrowser />
          <div className={own.proofs}>
            <div className={own.proof}>
              <div>
                <h3>Personal details are hidden first</h3>
                <p>
                  Before a page reaches our AI, the emails, cards, phone numbers and names it recognises are covered. Type
                  your own to see. This box runs in your browser.
                </p>
              </div>
              <Redact />
            </div>
            <div className={own.proof}>
              <div>
                <h3>There is no password to steal</h3>
                <p>
                  Sign in with your face, fingerprint or device PIN. If someone took our database, this is what they
                  would find where a password usually is.
                </p>
              </div>
              <dl className={own.theft}>
                {RECORD_KEPT.map(([name, value]) => (
                  <div key={name} data-none={value === "None" || undefined}>
                    <dt>{name}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
          <div className={s.linkRow}>
            <a href={EXTENSION} target="_blank" rel="noreferrer" className={s.textLink}>
              Get the extension
            </a>
            <Link href="/sign-in?new" className={s.textLink}>
              Create an account with a passkey
            </Link>
            <Link href="/privacy" className={s.textLink}>
              What we keep
            </Link>
          </div>
        </section>

        <section id="film" className={cn(s.wrap, s.section)}>
          <Heading claim="Watch it find the exit." rest="One cancellation, start to finish, in 27 seconds." />
          <Scrub className={s.tilt} from={1} to={0.3}>
            <Film />
          </Scrub>
        </section>

        <section className={cn(s.wrap, s.record)} aria-label="Why this exists">
          {RECORD.map((item) => (
            <div key={item.figure}>
              <Scrub from={0.98} to={0.6}>
                <Roll value={item.figure} />
              </Scrub>
              <p className={s.recordCopy}>{item.copy}</p>
              <a href={item.href} target="_blank" rel="noreferrer" className={s.textLink}>
                {item.source}
              </a>
            </div>
          ))}
        </section>

        <section className={cn(s.wrap, s.section, s.layersSection)}>
          <Layers />
        </section>

        <section id="detection" className={cn(s.wrap, s.section)}>
          <Heading
            claim="The page is steering you."
            rest="TrapKiller marks the exact words, names the trick, and tells you why it works."
          />
          <Scrub className={s.drawer} from={0.9} to={0.3}>
            <ScanStage />
          </Scrub>
          <Link href="/detection" className={s.textLink}>
            How detection works
          </Link>
        </section>

        <section id="cancellation" className={cn(s.wrap, s.section)}>
          <Heading
            claim="A maze built to tire you out."
            rest="The agent walks it for you, and it does not get tired."
          />
          <Scrub className={s.bento} from={1} to={0.35}>
            <div className={cn(s.cell, s.cellWide)}>
              <Maze />
              <p className={s.cellCopy}>
                <strong>It knows a detour from an exit.</strong> Pause offers, “are you sure” screens and guilt-trip buttons are
                read for what they are.
              </p>
            </div>

            <div id="security" className={s.cell}>
              <Once>
                <ul className={s.verbs}>
                  <li>Click</li>
                  <li>Type</li>
                  <li>Scroll</li>
                  <li>Wait</li>
                  <li>
                    <s>Buy</s>
                  </li>
                  <li>
                    <s>Subscribe</s>
                  </li>
                  <li>
                    <s>Change password</s>
                  </li>
                </ul>
              </Once>
              <p className={s.cellCopy}>
                <strong>Four actions.</strong> Purchases, new subscriptions and password changes are blocked.
              </p>
            </div>

            <div id="audit" className={s.cell}>
              <Once className={s.receiptSlot} amount={0.7}>
                <div className={s.receipt}>
                  <p className={s.receiptTitle}>StreamVault Premium</p>
                  <ol>
                    {RECEIPT.map(([event, actor]) => (
                      <li key={event} data-you={actor === "You"}>
                        <span>{event}</span>
                        <span>{actor}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              </Once>
              <p className={s.cellCopy}>
                <strong>A receipt for every run.</strong> Who did what, in order, with a screenshot at the end.
              </p>
            </div>

            <div className={cn(s.cell, s.cellWide)}>
              <div className={s.reach}>
                <div className={s.reachDevice}>
                  <p>Your device</p>
                  <ul>
                    <li>Page checks</li>
                    <li>Cancelling with the extension</li>
                    <li>Everything you type</li>
                  </ul>
                </div>
                <div className={s.reachGate} aria-hidden="true">
                  <span>Only when you ask</span>
                </div>
                <div className={s.reachCloud}>
                  <p>Our server</p>
                  <ul>
                    <li>Links you give the website scanner</li>
                    <li>Button names, if you ask for help</li>
                    <li>
                      <s>Private networks</s>
                    </li>
                  </ul>
                </div>
              </div>
              <p className={s.cellCopy}>
                <strong>The extension stays on your device.</strong> The scanner and agent on this website use a browser on
                our server, and it is walled off from private networks.
              </p>
            </div>
          </Scrub>
          <div className={s.linkRow}>
            <Link href="/cancellation" className={s.textLink}>
              How cancellation works
            </Link>
            <Link href="/audit" className={s.textLink}>
              The audit trail
            </Link>
            <Link href="/security" className={s.textLink}>
              The safety model
            </Link>
          </div>
        </section>

        <section id="patterns" className={cn(s.wrap, s.section)}>
          <Heading claim="Thirteen tricks to know by name." rest="Pick one to see how it sounds on a real page." />
          <Scrub className={s.gather} from={0.95} to={0.45}>
            <PatternIndex />
          </Scrub>
          <Link href="/patterns" className={s.textLink}>
            Open the pattern library
          </Link>
        </section>

        <section id="pricing" className={cn(s.wrap, s.section)}>
          <Heading claim="Pay for the exit, not the trap." rest="Scanning is free. The Day Pass ends on its own." />
          <Scrub className={s.plans} from={0.95} to={0.4}>
            {PLANS.map((plan, i) => (
              <div key={plan.name} className={s.plan} data-lead={plan.lead} style={place(i, PLANS.length)}>
                <h3 className={s.planName}>{plan.name}</h3>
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
                <Link href={plan.href} className={plan.lead ? s.primary : s.secondary}>
                  {plan.cta}
                </Link>
              </div>
            ))}
          </Scrub>
        </section>

        <section className={cn(s.wrap, s.section, s.faq)}>
          <h2 className={s.heading}>Before you start</h2>
          <div>
            {FAQ.map((item) => (
              <details key={item.q} className={s.question}>
                <summary>{item.q}</summary>
                <p>{item.a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className={s.close}>
          <Taut />
          <div className={s.wrap}>
            <Scrub from={0.85} to={0.5}>
              <h2 className={s.closeTitle} aria-label="Find the way out.">
                {["Find", "the", "way", "out."].map((word, w) => (
                  <span key={word} className={s.dropWord} aria-hidden="true">
                    {[...word].map((letter, i) => (
                      <span key={i} style={place([0, 4, 7, 10][w] + i, 14)}>
                        {letter}
                      </span>
                    ))}
                  </span>
                ))}
              </h2>
            </Scrub>
            <div className={s.actions}>
              <Link href="/dashboard" className={s.primary}>
                Open TrapKiller
              </Link>
              <a href={EXTENSION} target="_blank" rel="noreferrer" className={s.secondary}>
                Get the extension
              </a>
            </div>
          </div>
        </section>
      </Trail>
    </SiteShell>
  );
}
