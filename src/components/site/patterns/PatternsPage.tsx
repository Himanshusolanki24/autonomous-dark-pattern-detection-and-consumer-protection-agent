import Link from "next/link";
import { ArrowRight, ArrowUpRight, Code2, Timer, ToggleLeft, Type } from "lucide-react";
import {
  EXTENSION,
  PageCTA,
  PageHero,
  PageSection,
  SiteShell,
} from "@/components/site/SiteChrome";
import s from "@/components/site/site.module.css";
import p from "./patterns.module.css";
import { PATTERNS } from "./data";
import { PatternExplorer } from "./PatternExplorer";

const MATRIX = [
  {
    label: "Medium",
    count: "04",
    note: "Pressure or friction that changes a decision but does not hide the exit.",
    tone: p.sevMedium,
    items: ["Scarcity", "Disguised ads", "Nagging", "Social proof"],
  },
  {
    label: "High",
    count: "07",
    note: "A material cost, a hidden default, or a blocked exit.",
    tone: p.sevHigh,
    items: ["Confirmshaming", "False urgency", "Forced continuity", "Roach motel", "Drip pricing", "Obstruction", "Sneaking"],
  },
  {
    label: "Critical",
    count: "02",
    note: "The offer or the consent itself is misleading.",
    tone: p.sevCritical,
    items: ["Bait and switch", "Privacy zuckering"],
  },
];

const SIGNALS = [
  {
    icon: Type,
    title: "Copy",
    copy: "The words used for the decline option, the offer, or the consequence.",
    code: "“No thanks, I’ll keep paying more.”",
  },
  {
    icon: Code2,
    title: "Structure",
    copy: "Where the disclosure sits, how many steps the exit takes, what is above the fold.",
    code: "cancel route: 6 steps · terms: collapsed",
  },
  {
    icon: ToggleLeft,
    title: "Defaults",
    copy: "What is already selected before the user makes a choice.",
    code: "input[name=keep_benefits] checked",
  },
  {
    icon: Timer,
    title: "Timing",
    copy: "Countdowns, resets, and deadlines that are not tied to a real event.",
    code: "data-countdown=04:59 · resets on reload",
  },
];

export function PatternsPage() {
  return (
    <SiteShell>
      <PageHero
        label="Pattern library"
        title={
          <>
            Thirteen ways
            <br />
            <span className={s.pageTitleMuted}>the web pushes back.</span>
          </>
        }
        copy="The CCPA names thirteen categories of deceptive design. TrapKiller detects each one with a conservative ruleset, plus a server-side model for the ambiguous cases. Every finding keeps the phrase and the rule."
        actions={
          <>
            <Link href="/scanner" className={s.btnPrimary}>
              Scan a page
              <ArrowRight size={14} strokeWidth={2} aria-hidden="true" />
            </Link>
            <Link href="#index" className={s.btnGhost}>
              Browse the index
              <ArrowUpRight size={14} strokeWidth={2} aria-hidden="true" />
            </Link>
          </>
        }
        note={["13 categories", "8 families", "Phrase-level citations"]}
        aside={
          <div className={p.taxonomy}>
            <div className={p.taxonomyHead}>
              <p>Coverage map</p>
              <span>13 / 13</span>
            </div>
            <div className={p.taxonomyGrid}>
              {PATTERNS.map((pattern) => (
                <div key={pattern.name} className={p.taxonomyCell}>
                  <i aria-hidden="true" />
                  <span>{pattern.name}</span>
                </div>
              ))}
            </div>
            <div className={p.taxonomyFoot}>
              <span>rules + model</span>
              <b>every category has a rule ID</b>
            </div>
          </div>
        }
      />

      <PageSection
        id="index"
        label="01 / The index"
        title={
          <>
            Search the taxonomy.
            <br />
            Open any pattern.
          </>
        }
        copy="Each entry keeps the example phrase, the family, the severity, and the rule that produces the call. Filter by family or search for the words on the page in front of you."
        link={{ label: "How a finding is assembled", href: "#flow" }}
      >
        <PatternExplorer />
      </PageSection>

      <PageSection
        id="severity"
        label="02 / Severity"
        title={
          <>
            Severity is a judgment,
            <br />
            not a score.
          </>
        }
        copy="The severity reflects the consequence to the user, not how confident the detector is. Confidence is recorded separately, so a high-confidence minor issue does not become a critical one."
        link={{ label: "See the finding fields", href: "/detection#finding" }}
      >
        <div className={p.matrix}>
          {MATRIX.map((column) => (
            <div key={column.label} className={p.matrixCol}>
              <div className={p.matrixHead}>
                <p className={`${p.matrixLabel} ${column.tone}`}>
                  <i aria-hidden="true" />
                  {column.label}
                </p>
                <p className={p.matrixCount}>{column.count}</p>
                <p className={p.matrixNote}>{column.note}</p>
              </div>
              <ul className={p.matrixList}>
                {column.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </PageSection>

      <PageSection
        id="flow"
        label="03 / Phrase to finding"
        title={
          <>
            The sentence goes in.
            <br />
            A citation comes out.
          </>
        }
        copy="A finding is assembled in three passes. The phrase is captured, the structure is checked, and the result is written with a rule ID and a confidence value. Nothing is averaged away."
        link={{ label: "Read the detection pipeline", href: "/detection" }}
      >
        <div className={p.flow}>
          <div className={p.flowStep}>
            <p className={p.flowNum}>01 / phrase</p>
            <p className={p.flowTitle}>The page offers a choice</p>
            <p className={p.flowBody}>
              The decline label is read exactly as rendered, including punctuation and
              casing. The source element is kept.
            </p>
            <p className={p.flowQuote}>
              “No thanks, <b>I’ll keep paying more</b>.”
            </p>
          </div>
          <div className={p.flowStep}>
            <p className={p.flowNum}>02 / signal</p>
            <p className={p.flowTitle}>The rule checks the structure</p>
            <p className={p.flowBody}>
              A first-person cost is paired with a decline action. The button sits below
              the primary offer and is the only way to say no.
            </p>
            <p className={p.flowQuote}>
              rule <b>COPY-07</b> · element <b>button</b> · position <b>secondary</b>
            </p>
          </div>
          <div className={p.flowStep}>
            <p className={p.flowNum}>03 / finding</p>
            <p className={p.flowTitle}>The call is written down</p>
            <p className={p.flowBody}>
              The family, severity, confidence, and evidence are stored together. The
              model may add a second opinion; it does not overwrite the rule.
            </p>
            <p className={p.flowQuote}>
              confirmshaming · <b>high</b> · 0.94 · rules + model
            </p>
          </div>
        </div>
      </PageSection>

      <PageSection
        label="04 / Signals"
        title={
          <>
            Four places
            <br />
            a pattern hides.
          </>
        }
        copy="The rules look at what the page says, how it is built, what is selected for you, and when the pressure arrives. Most findings need more than one signal to become a call."
        link={{ label: "Open the scanner", href: "/scanner" }}
      >
        <div className={p.signals}>
          {SIGNALS.map((signal) => {
            const Icon = signal.icon;
            return (
              <div key={signal.title} className={p.signal}>
                <Icon className={p.signalIcon} size={16} strokeWidth={1.9} aria-hidden="true" />
                <p className={p.signalTitle}>{signal.title}</p>
                <p className={p.signalCopy}>{signal.copy}</p>
                <p className={p.signalCode}>{signal.code}</p>
              </div>
            );
          })}
        </div>
      </PageSection>

      <PageCTA
        title="Find the pattern on the page in front of you."
        copy="Paste a checkout or account URL. The scanner returns the phrase, the family, the rule, and the severity — not a mystery score."
        actions={
          <>
            <Link href="/scanner" className={s.btnPrimary}>
              Open the scanner
              <ArrowRight size={14} strokeWidth={2} aria-hidden="true" />
            </Link>
            <a href={EXTENSION} target="_blank" rel="noreferrer" className={s.btnGhost}>
              Install the extension
              <ArrowUpRight size={14} strokeWidth={2} aria-hidden="true" />
            </a>
          </>
        }
      />
    </SiteShell>
  );
}
