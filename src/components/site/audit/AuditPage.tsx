import Link from "next/link";
import { ArrowRight, ArrowUpRight, Check, FileCheck2, X } from "lucide-react";
import {
  EXTENSION,
  PageCTA,
  PageHero,
  PageSection,
  SiteShell,
} from "@/components/site/SiteChrome";
import s from "@/components/site/site.module.css";
import a from "./audit.module.css";
import { ReplayDemo } from "./ReplayDemo";

const EVENTS = [
  ["14:02:11", "perception", "Opened account page; found billing and cancellation route.", "ok"],
  ["14:02:12", "detection", "3 findings recorded with phrase, rule, and source element.", "ok"],
  ["14:02:13", "detection", "Pre-checked consent box flagged as a default.", "ok"],
  ["14:02:15", "planning", "Action chosen: click “Cancel membership”. Goal: cancel.", "ok"],
  ["14:02:21", "approval", "Frozen before the final submit. Waiting on a human.", "wait"],
  ["14:03:02", "approval", "Approved by the account owner. One action authorized.", "ok"],
  ["14:03:04", "action", "Submitted the cancellation form exactly as approved.", "ok"],
  ["14:03:09", "verification", "Confirmation page detected; proof screenshot captured.", "ok"],
  ["14:03:10", "audit", "Proof stored privately. Case closed with an outcome.", "ok"],
];

const CHAIN = [
  {
    n: "01",
    title: "Event log",
    copy: "Every perception, finding, plan, action, and approval is appended with a timestamp.",
    meta: "append-only",
  },
  {
    n: "02",
    title: "Proof capture",
    copy: "A screenshot and the detected page state are captured at verification, not before.",
    meta: "at verify",
    tone: "amber",
  },
  {
    n: "03",
    title: "Private bucket",
    copy: "Objects live in a private Supabase bucket. There is no public object URL.",
    meta: "agent-proofs",
  },
  {
    n: "04",
    title: "Signed link",
    copy: "The app mints a short-lived URL scoped to the account that owns the run.",
    meta: "minutes, not days",
    tone: "green",
  },
  {
    n: "05",
    title: "Retention",
    copy: "A daily cron deletes proof objects after seven days. The audit record remains.",
    meta: "7-day expiry",
  },
];

const RECORDED = [
  "Run ID, declared goal, target URL, and final status",
  "Each finding with its quote, rule ID, and severity",
  "Each action with its timestamp and result",
  "The approval actor, time, and the exact action approved",
  "Proof ID, page state, and signed-link metadata",
  "The outcome: confirmed, rejected, or stopped",
];

const NOT_RECORDED = [
  "Passwords, one-time codes, or card numbers",
  "Cookies or tokens from your personal browser",
  "Other tabs, history, bookmarks, or extensions",
  "Page content outside the declared run",
  "Raw browser session video or keystrokes",
  "Data from accounts you did not connect",
];

export function AuditPage() {
  return (
    <SiteShell>
      <PageHero
        label="Audit"
        title={
          <>
            Every click leaves
            <br />
            <span className={s.pageTitleMuted}>a receipt.</span>
          </>
        }
        copy="Events, findings, approvals, and outcomes are written as the agent works. Replay the decisions, not just the result — and keep a screenshot for the moment that mattered."
        actions={
          <>
            <Link href="/dashboard" className={s.btnPrimary}>
              Open the run console
              <ArrowRight size={14} strokeWidth={2} aria-hidden="true" />
            </Link>
            <Link href="/security" className={s.btnGhost}>
              How proofs are stored
              <ArrowUpRight size={14} strokeWidth={2} aria-hidden="true" />
            </Link>
          </>
        }
        note={["100% of final clicks approved", "7-day proof retention", "Account-scoped signed links"]}
        aside={
          <div className={a.caseFile}>
            <div className={a.caseBar}>
              <p>Case file · run 01J8…QK4</p>
              <span className={a.caseStatus}>
                <span className={s.liveDot} />
                closed
              </span>
            </div>
            <div className={a.caseBody}>
              <p className={a.caseTitle}>StreamFlow · Premium</p>
              <p className={a.caseMeta}>goal cancel · 9 events · 58 seconds</p>

              <div className={a.caseRows}>
                {EVENTS.slice(0, 5).map(([time, actor, event]) => (
                  <div key={time + event} className={a.caseRow}>
                    <span className={a.caseTime}>{time}</span>
                    <span className={a.caseActor}>{actor}</span>
                    <span className={a.caseEvent}>{event}</span>
                  </div>
                ))}
              </div>

              <div className={a.caseProof}>
                <span className={a.caseProofIcon}>
                  <FileCheck2 size={14} strokeWidth={2} aria-hidden="true" />
                </span>
                <div>
                  <p>Proof 01J8…QK4</p>
                  <span>agent-proofs/…/confirmation.png · expires in 7 days</span>
                </div>
              </div>

              <div className={a.caseFoot}>
                <span>approval 8f3c…a91</span>
                <span>verified 14:03:09</span>
              </div>
            </div>
          </div>
        }
      />

      <PageSection
        label="01 / Anatomy"
        title={
          <>
            A run is a sequence
            <br />
            of small, checkable facts.
          </>
        }
        copy="The audit log is not a summary written after the fact. Each row is appended when the step happens, and each row keeps enough context to answer “why did it do that?” later."
        link={{ label: "See the live activity page", href: "/activity" }}
      >
        <div className={a.tableWrap}>
          <table className={a.table}>
            <thead>
              <tr>
                <th>Time</th>
                <th>Actor</th>
                <th>Event</th>
                <th>Result</th>
              </tr>
            </thead>
            <tbody>
              {EVENTS.map(([time, actor, event, result]) => (
                <tr key={time + event}>
                  <td data-label="Time">{time}</td>
                  <td data-label="Actor">{actor}</td>
                  <td data-label="Event">{event}</td>
                  <td data-label="Result" className={result === "wait" ? a.wait : a.ok}>
                    {result === "wait" ? "frozen" : "recorded"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </PageSection>

      <PageSection
        label="02 / Proof chain"
        title={
          <>
            From a screenshot
            <br />
            to a short-lived link.
          </>
        }
        copy="Proof is only useful if you can trust where it came from and who can see it. The object is private, the link is scoped, and the retention job is the only thing that deletes it."
        link={{ label: "Read the privacy policy", href: "/privacy" }}
      >
        <div className={a.chain}>
          {CHAIN.map((node) => (
            <div
              key={node.n}
              className={`${a.chainNode} ${
                node.tone === "amber" ? a.chainNodeAmber : node.tone === "green" ? a.chainNodeGreen : ""
              }`}
            >
              <p className={a.chainNum}>{node.n}</p>
              <p className={a.chainTitle}>{node.title}</p>
              <p className={a.chainCopy}>{node.copy}</p>
              <p className={a.chainMeta}>{node.meta}</p>
            </div>
          ))}
        </div>
      </PageSection>

      <PageSection
        label="03 / Replay"
        title={
          <>
            Read the decisions,
            <br />
            not just the ending.
          </>
        }
        copy="Replay is a read-only view of the recorded state at each step. It shows what the agent saw, what it chose, and where it stopped. It never re-executes an action."
        link={{ label: "Open the activity log", href: "/activity" }}
      >
        <ReplayDemo />
      </PageSection>

      <PageSection
        id="recorded"
        label="04 / The record"
        title={
          <>
            Keep the evidence.
            <br />
            Drop the secrets.
          </>
        }
        copy="An audit trail should be complete enough to review and narrow enough to be safe. These are the boundaries the product is built around."
        link={{ label: "Security model", href: "/security" }}
      >
        <div className={a.recorded}>
          <div className={a.recordCol}>
            <p className={a.recordColHead}>
              <i aria-hidden="true" />
              Recorded
            </p>
            <ul>
              {RECORDED.map((item) => (
                <li key={item}>
                  <Check size={11} strokeWidth={2.6} aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div className={`${a.recordCol} ${a.recordColNo}`}>
            <p className={a.recordColHead}>
              <i aria-hidden="true" />
              Never recorded
            </p>
            <ul>
              {NOT_RECORDED.map((item) => (
                <li key={item}>
                  <X size={11} strokeWidth={2.6} aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </PageSection>

      <PageCTA
        title="A cancellation you can prove."
        copy="Start a run, approve the final click, and keep the receipt. The proof link is yours, and it expires on schedule."
        actions={
          <>
            <Link href="/dashboard" className={s.btnPrimary}>
              Open TrapKiller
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
