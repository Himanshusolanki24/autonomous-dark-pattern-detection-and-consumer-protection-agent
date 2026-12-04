import Link from "next/link";
import { ArrowRight, ArrowUpRight, ScanLine } from "lucide-react";
import {
  EXTENSION,
  PageCTA,
  PageHero,
  PageSection,
  SiteShell,
} from "@/components/site/SiteChrome";
import s from "@/components/site/site.module.css";
import d from "./detection.module.css";

const PIPELINE = [
  {
    n: "01",
    title: "Capture",
    meta: "Visible text and interactive elements are read from the rendered page.",
    time: "12 ms · local",
  },
  {
    n: "02",
    title: "Normalize",
    meta: "Markup noise is stripped. Sentences, labels, and defaults are kept.",
    time: "4 ms · local",
  },
  {
    n: "03",
    title: "Rules",
    meta: "Thirteen pattern families are matched against phrases and structure.",
    time: "9 ms · local",
  },
  {
    n: "04",
    title: "Model",
    meta: "Only ambiguous copy goes to the classifier. It must pick a known family.",
    time: "180 ms · server",
  },
  {
    n: "05",
    title: "Ledger",
    meta: "Each finding keeps its quote, rule, severity, and source element.",
    time: "2 ms · local",
    hot: true,
  },
];

const COMPARE = [
  {
    quote: "“Only 2 seats left at this price.”",
    signal: (
      <>
        <b>data-countdown</b> is set to 04:59 and resets on every reload. The inventory
        number is not fetched from a stock service.
      </>
    ),
    verdict: "False urgency",
  },
  {
    quote: "“Your free trial converts automatically.”",
    signal: (
      <>
        The consent box is <b>pre-checked</b>, and the renewal term sits in a collapsed
        disclosure below the primary button.
      </>
    ),
    verdict: "Forced continuity",
  },
  {
    quote: "“Cancel by phone, weekdays 9–5.”",
    signal: (
      <>
        No web cancellation route is exposed. The only path is a <b>support link</b> that
        opens a contact form with a 48-hour response window.
      </>
    ),
    verdict: "Roach motel",
  },
];

const FIELDS = [
  ["pattern", "confirmshaming", ""],
  ["family", "copy / consent", ""],
  ["severity", "high", "amber"],
  ["confidence", "0.94", "green"],
  ["detector", "rules + model", ""],
  ["rule", "COPY-07 · decline-label", ""],
  ["source", "button label + DOM path", ""],
  ["evidence", "exact phrase retained", "green"],
];

export function DetectionPage() {
  return (
    <SiteShell>
      <PageHero
        label="Detection"
        title={
          <>
            Manipulation has a grammar.
            <br />
            <span className={s.pageTitleMuted}>We mark it.</span>
          </>
        }
        copy="TrapKiller reads the rendered page, not just the marketing copy. It keeps the sentence, the element that produced it, the rule that matched, and the reason the call was made."
        actions={
          <>
            <Link href="/scanner" className={s.btnPrimary}>
              Scan a page
              <ArrowRight size={14} strokeWidth={2} aria-hidden="true" />
            </Link>
            <Link href="/patterns" className={s.btnGhost}>
              Browse the 13 patterns
              <ArrowUpRight size={14} strokeWidth={2} aria-hidden="true" />
            </Link>
          </>
        }
        note={["Local-first scan", "Phrase-level evidence", "No unexplained score"]}
        aside={
          <div className={d.trace}>
            <div className={d.traceBar}>
              <span className={d.traceDots} aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
              <span className={d.traceUrl}>checkout.streamflow.example.com/account</span>
              <span className={d.traceHead} style={{ border: 0, padding: 0 }}>
                <span>
                  <span className={s.liveDot} />
                  live
                </span>
              </span>
            </div>
            <div className={d.traceBody}>
              <div className={d.traceHead}>
                <p>Evidence trace</p>
                <span>
                  <span className={s.amberDot} />3 findings
                </span>
              </div>

              <div className={d.traceRow}>
                <span className={d.traceNum}>01</span>
                <div>
                  <p className={d.traceKey}>page copy</p>
                  <p className={d.traceQuote}>
                    “No thanks, <span className={d.traceMark}>I’ll keep paying more</span>.”
                  </p>
                </div>
                <span className={d.traceTag}>captured</span>
              </div>

              <div className={d.traceRow}>
                <span className={d.traceNum}>02</span>
                <div>
                  <p className={d.traceKey}>markup</p>
                  <p className={d.traceCode}>
                    &lt;button aria-label=&quot;Decline and continue paying&quot;&gt;
                  </p>
                </div>
                <span className={d.traceTag}>parsed</span>
              </div>

              <div className={d.traceRow}>
                <span className={d.traceNum}>03</span>
                <div>
                  <p className={d.traceKey}>finding</p>
                  <p className={d.traceQuote}>Confirmshaming · high · 0.94</p>
                </div>
                <span className={`${d.traceTag} ${d.traceTagHot}`}>flagged</span>
              </div>

              <div className={d.traceFoot}>
                <span>rules v2.4 · 13 families</span>
                <strong>0 bytes uploaded</strong>
              </div>
            </div>
          </div>
        }
      />

      <PageSection
        label="01 / The scan"
        title={
          <>
            From rendered page
            <br />
            to reviewable evidence.
          </>
        }
        copy="The local scan is deliberately boring: capture, normalize, match, explain. The model is only called when the rules cannot make a confident call, and it never invents a category."
        link={{ label: "See the pattern library", href: "/patterns" }}
      >
        <div className={d.pipeline}>
          {PIPELINE.map((step) => (
            <div key={step.n} className={`${d.pipeStep} ${step.hot ? d.pipeStepHot : ""}`}>
              <p className={d.pipeNum}>{step.n}</p>
              <p className={d.pipeTitle}>{step.title}</p>
              <p className={d.pipeMeta}>{step.meta}</p>
              <p className={d.pipeTime}>{step.time}</p>
            </div>
          ))}
        </div>
      </PageSection>

      <PageSection
        label="02 / Page vs markup"
        title={
          <>
            The sentence is the surface.
            <br />
            The structure is the tell.
          </>
        }
        copy="A dark pattern is rarely one deceptive word. It is a default, a hidden disclosure, a button label, a timer that resets. TrapKiller reads both layers and keeps them together."
        link={{ label: "Open the scanner", href: "/scanner" }}
      >
        <div className={d.compare}>
          <div className={d.compareHead}>
            <span>The page says</span>
            <span>The markup says</span>
          </div>
          {COMPARE.map((row) => (
            <div key={row.quote} className={d.compareRow}>
              <div className={d.compareCell}>
                <p className={d.compareLabel}>visible copy</p>
                <p className={d.compareQuote}>{row.quote}</p>
              </div>
              <div className={d.compareCell}>
                <p className={d.compareLabel}>structural signal</p>
                <p className={d.compareSignal}>{row.signal}</p>
                <span className={d.compareVerdict}>
                  <ScanLine size={10} strokeWidth={2.2} aria-hidden="true" />
                  {row.verdict}
                </span>
              </div>
            </div>
          ))}
        </div>
      </PageSection>

      <PageSection
        label="03 / A finding"
        title={
          <>
            No score without
            <br />
            a sentence behind it.
          </>
        }
        copy="Every finding is a small case file. If the evidence is weak, the finding says so. If two detectors disagree, both calls stay visible instead of being averaged into a single number."
        link={{ label: "How severity is assigned", href: "/patterns#severity" }}
      >
        <div className={d.finding}>
          <div className={d.findingLeft}>
            <span className={d.findingTag}>
              <span className={s.amberDot} />
              Finding 03 · confirmshaming
            </span>
            <p className={d.findingQuote}>
              “No thanks, <span className={d.findingMark}>I’ll keep paying more</span>.”
            </p>
            <p className={d.findingExplain}>
              The decline option is written as a self-deprecating admission. The
              affirmative choice is framed as the only reasonable one. The label is a
              button, not a link, and it sits below the primary offer.
            </p>
            <p className={d.findingRule}>
              <b>Why this rule exists:</b> confirmshaming works by making the user feel
              foolish for choosing the cheaper or safer option. The rule looks for a
              first-person cost framed as a preference, paired with a decline action.
            </p>
          </div>
          <div className={d.findingFields}>
            {FIELDS.map(([key, value, tone]) => (
              <div key={key} className={d.field}>
                <span className={d.fieldKey}>{key}</span>
                <span
                  className={`${d.fieldValue} ${
                    tone === "green" ? d.fieldValueGreen : tone === "amber" ? d.fieldValueAmber : ""
                  }`}
                >
                  {value}
                </span>
              </div>
            ))}
          </div>
        </div>
      </PageSection>

      <PageSection
        label="04 / Two detectors"
        title={
          <>
            Rules for the known.
            <br />
            A model for the ambiguous.
          </>
        }
        copy="The ruleset is conservative and auditable. The model is a second opinion, not the source of truth. It can raise confidence or ask for review; it cannot create a new category."
        link={{ label: "Read the detection taxonomy", href: "/patterns" }}
      >
        <div className={d.detectors}>
          <div className={d.detector}>
            <div className={d.detectorHead}>
              <p className={d.detectorName}>Deterministic rules</p>
              <span className={d.detectorKind}>runs locally</span>
            </div>
            <p className={d.detectorCopy}>
              Phrase lists, structural checks, and known UI patterns. Fast, explainable,
              and stable across releases.
            </p>
            <ul className={d.detectorList}>
              <li>Exact phrase and label matching across 13 families</li>
              <li>Structural signals: pre-checked boxes, hidden terms, reset timers</li>
              <li>Every match cites the rule ID and the source element</li>
              <li>No page content leaves the device during a passive scan</li>
            </ul>
          </div>

          <div className={d.detector}>
            <div className={d.detectorHead}>
              <p className={d.detectorName}>Classifier</p>
              <span className={d.detectorKind}>server-side</span>
            </div>
            <p className={d.detectorCopy}>
              Called only when the rules find pressure language without a clean match.
              It returns a label from the same 13 families and a confidence value.
            </p>
            <ul className={d.detectorList}>
              <li>Must choose an existing family — no free-form labels</li>
              <li>Confidence below the review threshold stays unresolved</li>
              <li>Model output is stored beside the rule result, not over it</li>
              <li>Disabled entirely for local-only scans</li>
            </ul>
            <div className={d.threshold}>
              <div className={d.thresholdBar} aria-hidden="true">
                <span className={d.thresholdMark} />
              </div>
              <div className={d.thresholdLabels}>
                <span>0.0 · review</span>
                <span>0.62 · cite</span>
                <span>1.0 · confident</span>
              </div>
            </div>
          </div>
        </div>
      </PageSection>

      <PageCTA
        title="Point it at the page that keeps asking."
        copy="Scan a checkout, a trial, or an account page. You will see the phrase, the rule, and the reason — before you decide anything."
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
