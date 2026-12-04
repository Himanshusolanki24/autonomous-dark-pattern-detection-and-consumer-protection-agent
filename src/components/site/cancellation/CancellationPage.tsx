import Link from "next/link";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Check,
  Clock3,
  Keyboard,
  Lock,
  MousePointerClick,
  X,
} from "lucide-react";
import {
  EXTENSION,
  PageCTA,
  PageHero,
  PageSection,
  SiteShell,
} from "@/components/site/SiteChrome";
import s from "@/components/site/site.module.css";
import c from "./cancellation.module.css";

const MANUAL = [
  { title: "Account", note: "find billing" },
  { title: "Billing", note: "small grey link", friction: true },
  { title: "“Contact us”", note: "no cancel button", friction: true },
  { title: "Chatbot", note: "loops twice", friction: true },
  { title: "Hold", note: "12 min queue", friction: true },
  { title: "Retention", note: "50% off offer", friction: true },
  { title: "Email link", note: "expires in 24h", friction: true },
  { title: "Phone only", note: "weekdays 9–5", friction: true },
];

const AGENT = [
  { title: "Detect", note: "find the route" },
  { title: "Plan", note: "declare the goal" },
  { title: "Navigate", note: "fill and continue" },
  { title: "Approval", note: "you decide", gate: true },
  { title: "Execute", note: "one approved click" },
  { title: "Verify", note: "proof saved", done: true },
];

const ACTIONS = [
  {
    icon: MousePointerClick,
    name: "Click",
    copy: "Follow links, choose the cancellation option, and submit the form you approved.",
    example: "account → cancel plan",
  },
  {
    icon: Keyboard,
    name: "Type",
    copy: "Fill a reason field or a confirmation phrase. It never types a password.",
    example: "“Moving to another service”",
  },
  {
    icon: ArrowDown,
    name: "Scroll",
    copy: "Reach a hidden link or a disclosure that is below the fold.",
    example: "terms → cancellation policy",
  },
  {
    icon: Clock3,
    name: "Wait",
    copy: "Pause for a page to load or a support queue to respond. Bounded by a timeout.",
    example: "max 30s per step",
  },
];

const TRANSCRIPT = [
  {
    who: "agent",
    copy: "Reached the retention screen. The page offers 50% off for three months.",
  },
  {
    who: "site",
    copy: "“Are you sure? You’ll lose your watch history and downloads.”",
  },
  {
    who: "agent",
    copy: (
      <>
        Declining the save offer. The declared goal is <b>cancel</b>, not renegotiate.
      </>
    ),
  },
  {
    who: "site",
    copy: "“Confirm cancellation — your plan ends on 4 January.”",
  },
  {
    who: "agent",
    copy: "Final confirmation is frozen. Waiting for human approval.",
  },
];

export function CancellationPage() {
  return (
    <SiteShell>
      <PageHero
        center
        label="Cancellation"
        title={
          <>
            The maze is the product.
            <br />
            <span className={s.pageTitleMuted}>We walk it anyway.</span>
          </>
        }
        copy="TrapKiller opens the account, follows the cancellation path, and handles the retention offers. It can click, type, scroll, and wait — nothing else. The final confirmation stays frozen until you approve it."
        actions={
          <>
            <Link href="/demo" className={s.btnPrimary}>
              Watch a run
              <ArrowRight size={14} strokeWidth={2} aria-hidden="true" />
            </Link>
            <Link href="/security" className={s.btnGhost}>
              Read the safety model
              <ArrowUpRight size={14} strokeWidth={2} aria-hidden="true" />
            </Link>
          </>
        }
        note={["One declared goal", "Four bounded actions", "A real stop"]}
      >
        <div className={c.paths}>
          <div className={c.pathsBar}>
            <p>Two ways to leave the same service</p>
            <span>same account · same day</span>
          </div>

          <div className={c.lane}>
            <div className={c.laneLabel}>
              <p className={c.laneName}>Without TrapKiller</p>
              <p className={c.laneMeta}>8 steps · 4 dead ends</p>
            </div>
            <div className={c.laneTrack}>
              {MANUAL.map((node, index) => (
                <div key={node.title} className={`${c.node} ${node.friction ? c.nodeFriction : ""}`}>
                  <span className={c.nodeNum}>{String(index + 1).padStart(2, "0")}</span>
                  <div>
                    <p className={c.nodeTitle}>{node.title}</p>
                    <p className={c.nodeNote}>{node.note}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className={c.laneFootnote}>
            <span>Friction is the feature.</span>
            <b>Average time: 18 minutes, if you finish.</b>
          </div>

          <div className={c.lane}>
            <div className={c.laneLabel}>
              <p className={c.laneName}>With TrapKiller</p>
              <p className={c.laneMeta}>6 steps · 1 decision</p>
            </div>
            <div className={c.laneTrack}>
              {AGENT.map((node, index) => (
                <div
                  key={node.title}
                  className={`${c.node} ${node.gate ? c.nodeGate : ""} ${node.done ? c.nodeDone : ""}`}
                >
                  <span className={c.nodeNum}>{String(index + 1).padStart(2, "0")}</span>
                  <div>
                    <p className={c.nodeTitle}>{node.title}</p>
                    <p className={c.nodeNote}>{node.note}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className={c.laneFootnote}>
            <span>You still make the final call.</span>
            <b>Nothing irreversible happens without you.</b>
          </div>
        </div>
      </PageHero>

      <PageSection
        label="01 / The gate"
        title={
          <>
            The agent does the work.
            <br />
            You keep the decision.
          </>
        }
        copy="Every run has a declared goal and a hard stop. When the agent reaches the irreversible action, it freezes, shows you what will happen, and waits. Approving executes exactly one action. Rejecting ends the run."
        link={{ label: "See the approval record", href: "/audit" }}
      >
        <div className={c.gate}>
          <div className={c.gateSide}>
            <p className={c.gateLabel}>Before the gate</p>
            <p className={c.gateTitle}>The agent prepares</p>
            <p className={c.gateCopy}>
              It reads the page, finds the cancellation route, and fills everything that
              is reversible.
            </p>
            <ul className={c.gateList}>
              <li><span>01</span>Open the account page and locate billing.</li>
              <li><span>02</span>Follow the cancellation route, including hidden links.</li>
              <li><span>03</span>Decline retention offers without accepting new terms.</li>
              <li><span>04</span>Fill the reason field and stop before submit.</li>
            </ul>
          </div>

          <div className={c.gateCore}>
            <span className={c.gateLock}>
              <Lock size={18} strokeWidth={2} aria-hidden="true" />
            </span>
            <p className={c.gateCoreTitle}>Irreversible action</p>
            <p className={c.gateCoreMeta}>frozen · waiting on you</p>
            <div className={c.gateDecision} aria-hidden="true">
              <span className={c.gateReject}>Reject</span>
              <span className={c.gateApprove}>Approve</span>
            </div>
          </div>

          <div className={c.gateSide}>
            <p className={c.gateLabel}>After the gate</p>
            <p className={c.gateTitle}>The agent executes</p>
            <p className={c.gateCopy}>
              One approved action, one verification pass, one proof record. Then the
              browser is released.
            </p>
            <ul className={c.gateList}>
              <li><span>05</span>Submit the exact action you approved.</li>
              <li><span>06</span>Read the confirmation state and capture proof.</li>
              <li><span>07</span>Write the outcome to the audit log.</li>
              <li><span>08</span>Close the session and release the browser.</li>
            </ul>
          </div>
        </div>
      </PageSection>

      <PageSection
        label="02 / Bounded actions"
        title={
          <>
            Four verbs.
            <br />
            No side quests.
          </>
        }
        copy="The agent cannot purchase, subscribe, change a password, or accept a new offer. The action set is enforced server-side, not just hidden in the interface."
        link={{ label: "Read the permission matrix", href: "/security#permissions" }}
      >
        <div className={c.actions}>
          {ACTIONS.map((action) => {
            const Icon = action.icon;
            return (
              <div key={action.name} className={c.action}>
                <Icon className={c.actionIcon} size={16} strokeWidth={1.9} aria-hidden="true" />
                <p className={c.actionName}>{action.name}</p>
                <p className={c.actionCopy}>{action.copy}</p>
                <p className={c.actionExample}>
                  <b>example</b>
                  {action.example}
                </p>
              </div>
            );
          })}
        </div>
        <div className={c.blockedStrip}>
          <p>Never allowed</p>
          <span>purchase</span>
          <span>subscribe</span>
          <span>change_password</span>
          <span>accept_offer</span>
          <span>download_file</span>
        </div>
      </PageSection>

      <PageSection
        label="03 / Retention"
        title={
          <>
            The save offer
            <br />
            is not the goal.
          </>
        }
        copy="Retention screens are designed to make cancellation feel like a negotiation. The agent treats them as friction to pass, not an offer to consider. It never accepts a discount, a pause, or a plan change on your behalf."
        link={{ label: "What a run records", href: "/audit#recorded" }}
      >
        <div className={c.transcript}>
          <div className={c.transcriptBar}>
            <p>Run transcript · streamflow.example.com</p>
            <span>goal: cancel</span>
          </div>
          <div className={c.transcriptBody}>
            {TRANSCRIPT.map((turn, index) => (
              <div
                key={index}
                className={`${c.turn} ${turn.who === "agent" ? c.turnAgent : c.turnSite}`}
              >
                <span className={c.turnWho}>{turn.who}</span>
                <span className={c.turnDot} aria-hidden="true" />
                <p className={c.turnCopy}>{turn.copy}</p>
              </div>
            ))}
          </div>
        </div>
      </PageSection>

      <PageSection
        label="04 / Outcomes"
        title={
          <>
            Two decisions.
            <br />
            Two clean endings.
          </>
        }
        copy="There is no ambiguous middle state. Approving executes the action you saw. Rejecting stops the run without touching the account. Both outcomes are written down."
      >
        <div className={c.outcomes}>
          <div className={`${c.outcome} ${c.outcomeApprove}`}>
            <p className={c.outcomeHead}>
              <i aria-hidden="true" />
              You approve
            </p>
            <p className={c.outcomeTitle}>One action, then proof.</p>
            <p className={c.outcomeCopy}>
              The agent submits the confirmation you approved, checks the page state, and
              stores a screenshot with a short-lived signed link.
            </p>
            <ul className={c.outcomeList}>
              <li><Check size={11} strokeWidth={2.6} aria-hidden="true" />The exact action is recorded before it runs.</li>
              <li><Check size={11} strokeWidth={2.6} aria-hidden="true" />The confirmation page is verified, not assumed.</li>
              <li><Check size={11} strokeWidth={2.6} aria-hidden="true" />The proof is retained for seven days, then deleted.</li>
            </ul>
          </div>

          <div className={`${c.outcome} ${c.outcomeReject}`}>
            <p className={c.outcomeHead}>
              <i aria-hidden="true" />
              You reject
            </p>
            <p className={c.outcomeTitle}>Nothing happens. Cleanly.</p>
            <p className={c.outcomeCopy}>
              The run stops at the gate. The browser session is released, the account is
              untouched, and the rejection is logged with the reason.
            </p>
            <ul className={c.outcomeList}>
              <li><X size={11} strokeWidth={2.6} aria-hidden="true" />No click is sent after a rejection.</li>
              <li><X size={11} strokeWidth={2.6} aria-hidden="true" />No retry loop, no hidden fallback.</li>
              <li><X size={11} strokeWidth={2.6} aria-hidden="true" />The case closes with a reviewable record.</li>
            </ul>
          </div>
        </div>
      </PageSection>

      <PageCTA
        title="You should not have to outlast a cancellation flow."
        copy="Watch the agent reach the gate, then decide for yourself. The demo uses a fictional service and a real approval pause."
        actions={
          <>
            <Link href="/demo" className={s.btnPrimary}>
              Watch the demo run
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
