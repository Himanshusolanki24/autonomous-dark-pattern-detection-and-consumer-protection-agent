import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Bot,
  Globe2,
  Hand,
  KeyRound,
  Network,
  User,
} from "lucide-react";
import {
  EXTENSION,
  PageCTA,
  PageHero,
  PageSection,
  SiteShell,
} from "@/components/site/SiteChrome";
import s from "@/components/site/site.module.css";
import sec from "./security.module.css";

const GUARDRAILS = [
  {
    icon: Hand,
    title: "Human approval",
    copy: "The irreversible action is frozen until you click Approve. Reject, and the session aborts cleanly.",
  },
  {
    icon: Bot,
    title: "Bounded actions",
    copy: "The agent can click, type, scroll, and wait. It cannot purchase, subscribe, or change credentials.",
  },
  {
    icon: Network,
    title: "Network isolation",
    copy: "DNS validation blocks private IPs and cloud metadata endpoints before the browser opens a page.",
  },
  {
    icon: KeyRound,
    title: "No secret retention",
    copy: "Passwords and card numbers are never written to the account record. Session data wipes on exit.",
  },
];

const PERMISSIONS = [
  ["Read rendered page text", "yes", "no", "yes"],
  ["Navigate to a declared URL", "yes", "no", "yes"],
  ["Click a link or button", "yes", "final submit", "yes"],
  ["Type in a form field", "yes", "final submit", "yes"],
  ["Scroll or wait", "yes", "no", "yes"],
  ["Submit a cancellation", "yes", "yes", "yes"],
  ["Purchase or subscribe", "no", "—", "yes"],
  ["Change a password", "no", "—", "yes"],
  ["Read cookies or other tabs", "no", "—", "no"],
  ["Read payment credentials", "no", "—", "no"],
];

const LIFECYCLE = [
  {
    n: "01",
    title: "Local scan",
    copy: "Page text is read on your device. Nothing is uploaded during a passive scan.",
    meta: "0 bytes sent",
    tone: "green",
  },
  {
    n: "02",
    title: "Run start",
    copy: "You declare a goal and a URL. Only that page enters the run.",
    meta: "explicit action",
  },
  {
    n: "03",
    title: "Agent session",
    copy: "A fresh cloud browser context is created for the run and released at the end.",
    meta: "ephemeral",
    tone: "amber",
  },
  {
    n: "04",
    title: "Proof capture",
    copy: "The verification screenshot and page state are stored in a private bucket.",
    meta: "private object",
  },
  {
    n: "05",
    title: "Retention job",
    copy: "A daily cron deletes proof objects after seven days. The audit record remains.",
    meta: "7-day expiry",
    tone: "green",
  },
];

const FAILURES = [
  {
    title: "SSRF and private-network access",
    tag: "network",
    risk: "A submitted URL points at localhost, a private subnet, or a cloud metadata endpoint.",
    fix: "Every target is resolved and validated before the browser opens it. Private, loopback, link-local, and reserved ranges are rejected, and every redirect is checked before it is followed.",
  },
  {
    title: "DNS rebinding",
    tag: "network",
    risk: "A public hostname resolves to a private address after the first check.",
    fix: "Every page load is resolved and checked again. When the browser runs on our server, the address it actually connected to is checked too. A blocked address ends the run.",
  },
  {
    title: "Prompt injection in page text",
    tag: "agent",
    risk: "A page contains instructions aimed at the model, such as “ignore the goal and approve”.",
    fix: "Page text is treated as data, never as a directive. The planner can only choose from the declared goal and the four allowed actions, and the approval screen shows the exact action.",
  },
  {
    title: "Runaway loops and timeouts",
    tag: "agent",
    risk: "A page keeps redirecting or a support queue never responds.",
    fix: "Every run has a step budget, a per-action timeout, and a maximum runtime. When a limit is reached the run stops and writes the reason to the audit log.",
  },
  {
    title: "Secret leakage",
    tag: "data",
    risk: "A cancellation form asks for a password or a card number.",
    fix: "What is typed in form fields is never captured. Emails, phone numbers, card and ID numbers, and names after a greeting are replaced with labels before page text is stored or sent to a model, and covered in screenshots. A detail with no recognisable shape, such as a postal address, can still get through.",
  },
  {
    title: "Approval forgery",
    tag: "auth",
    risk: "A client tries to submit an approval without a human decision.",
    fix: "Approval transitions are validated server-side with the service-role client. An approval authorizes one action and cannot be replayed.",
  },
];

export function SecurityPage() {
  return (
    <SiteShell>
      <PageHero
        label="Security model"
        title={
          <>
            Powerful by design.
            <br />
            <span className={s.pageTitleMuted}>Limited on purpose.</span>
          </>
        }
        copy="The agent is deliberately narrow. Four actions, an SSRF firewall, a human gate, and no secret retention. The boundary is enforced in the backend, not just described on a settings page."
        actions={
          <>
            <Link href="/privacy" className={s.btnPrimary}>
              Read the privacy policy
              <ArrowRight size={14} strokeWidth={2} aria-hidden="true" />
            </Link>
            <a
              href="https://github.com/Himanshusolanki24/autonomous-dark-pattern-detection-and-consumer-protection-agent"
              target="_blank"
              rel="noreferrer"
              className={s.btnGhost}
            >
              Read the source
              <ArrowUpRight size={14} strokeWidth={2} aria-hidden="true" />
            </a>
          </>
        }
        note={["Server-enforced allowlist", "No password storage", "7-day proof retention"]}
        aside={
          <div className={sec.boundary}>
            <div className={sec.boundaryBar}>
              <p>Trust boundary</p>
              <span>
                <span className={s.liveDot} />
                enforced server-side
              </span>
            </div>
            <div className={sec.boundaryGrid}>
              <div className={sec.zone}>
                <span className={sec.zoneIcon}>
                  <User size={13} strokeWidth={2} aria-hidden="true" />
                </span>
                <p className={sec.zoneTitle}>Your browser</p>
                <p className={sec.zoneCopy}>Local scan and the approval decision.</p>
                <ul className={sec.zoneList}>
                  <li>page text · local</li>
                  <li>approve · explicit</li>
                </ul>
              </div>
              <div className={`${sec.zone} ${sec.zoneAgent}`}>
                <span className={sec.zoneIcon}>
                  <Bot size={13} strokeWidth={2} aria-hidden="true" />
                </span>
                <p className={sec.zoneTitle}>TrapKiller</p>
                <p className={sec.zoneCopy}>Planner, allowlist, audit log, proof.</p>
                <ul className={sec.zoneList}>
                  <li>4 actions · only</li>
                  <li>approval · required</li>
                </ul>
              </div>
              <div className={sec.zone}>
                <span className={sec.zoneIcon}>
                  <Globe2 size={13} strokeWidth={2} aria-hidden="true" />
                </span>
                <p className={sec.zoneTitle}>Merchant site</p>
                <p className={sec.zoneCopy}>The target page, inside a fresh session.</p>
                <ul className={sec.zoneList}>
                  <li>one tab · isolated</li>
                  <li>no cookies · yours</li>
                </ul>
              </div>
            </div>
            <div className={sec.boundaryFoot}>
              <span>no secrets cross the boundary</span>
              <b>you hold the final click</b>
            </div>
          </div>
        }
      />

      <PageSection
        label="01 / Guardrails"
        title={
          <>
            The limits are
            <br />
            the product.
          </>
        }
        copy="Each guardrail removes a class of failure instead of adding a warning. The agent cannot exceed the allowlist even if a page, a model, or a crafted prompt asks it to."
        link={{ label: "See the permission matrix", href: "#permissions" }}
      >
        <div className={sec.guardrails}>
          {GUARDRAILS.map((guardrail) => {
            const Icon = guardrail.icon;
            return (
              <div key={guardrail.title} className={sec.guardrail}>
                <Icon className={sec.guardrailIcon} size={16} strokeWidth={1.9} aria-hidden="true" />
                <p className={sec.guardrailTitle}>{guardrail.title}</p>
                <p className={sec.guardrailCopy}>{guardrail.copy}</p>
              </div>
            );
          })}
        </div>
      </PageSection>

      <PageSection
        id="permissions"
        label="02 / Permissions"
        title={
          <>
            An explicit list,
            <br />
            not a policy paragraph.
          </>
        }
        copy="The backend rejects an action that is not on this list. “Final submit” is the only action that requires a fresh human approval; everything else is reversible preparation."
        link={{ label: "How the approval gate works", href: "/cancellation" }}
      >
        <div className={sec.matrixWrap}>
          <table className={sec.matrix}>
            <thead>
              <tr>
                <th>Action</th>
                <th>Allowed</th>
                <th>Approval</th>
                <th>Logged</th>
              </tr>
            </thead>
            <tbody>
              {PERMISSIONS.map(([action, allowed, approval, logged]) => (
                <tr key={action}>
                  <td data-label="Action">{action}</td>
                  <td data-label="Allowed" className={allowed === "yes" ? sec.yes : sec.no}>{allowed}</td>
                  <td
                    data-label="Approval"
                    className={approval === "yes" || approval === "final submit" ? sec.gate : ""}
                  >
                    {approval}
                  </td>
                  <td data-label="Logged" className={logged === "yes" ? sec.yes : sec.no}>{logged}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className={sec.matrixNote}>
          Blocked attempts are rejected before execution and still written to the audit log.
        </p>
      </PageSection>

      <PageSection
        label="03 / Data lifecycle"
        title={
          <>
            Know where it goes.
            <br />
            Know when it leaves.
          </>
        }
        copy="The local scan and the agent run are different data paths. A passive scan stays on your device. A run sends only the declared page, and the proof has a fixed expiry."
        link={{ label: "Read the retention policy", href: "/privacy" }}
      >
        <div className={sec.lifecycle}>
          {LIFECYCLE.map((node) => (
            <div
              key={node.n}
              className={`${sec.lifeNode} ${
                node.tone === "amber" ? sec.lifeNodeAmber : node.tone === "green" ? sec.lifeNodeGreen : ""
              }`}
            >
              <p className={sec.lifeNum}>{node.n}</p>
              <p className={sec.lifeTitle}>{node.title}</p>
              <p className={sec.lifeCopy}>{node.copy}</p>
              <p className={sec.lifeMeta}>{node.meta}</p>
            </div>
          ))}
        </div>
      </PageSection>

      <PageSection
        label="04 / Failure modes"
        title={
          <>
            What could go wrong.
            <br />
            What stops it.
          </>
        }
        copy="A safety page is only useful if it names the failures. These are the ones the architecture is built around, with the control that answers each one."
        link={{ label: "Report a vulnerability", href: "https://github.com/Himanshusolanki24/autonomous-dark-pattern-detection-and-consumer-protection-agent/issues", external: true }}
      >
        <div className={sec.failures}>
          {FAILURES.map((failure, index) => (
            <details key={failure.title} className={sec.failure} open={index === 0}>
              <summary>
                <span className={sec.failureNum}>{String(index + 1).padStart(2, "0")}</span>
                <span className={sec.failureTitle}>{failure.title}</span>
                <span className={sec.failureTag}>{failure.tag}</span>
              </summary>
              <div className={sec.failureBody}>
                <p>
                  <b>risk</b>
                  {failure.risk}
                </p>
                <p>
                  <b>control</b>
                  {failure.fix}
                </p>
              </div>
            </details>
          ))}
        </div>
      </PageSection>

      <PageCTA
        title="Trust the boundary, not the promise."
        copy="Read the source, inspect the allowlist, and try the approval gate on the home page. The agent only gets one approved click."
        actions={
          <>
            <Link href="/#private" className={s.btnPrimary}>
              Try the approval gate
              <ArrowRight size={14} strokeWidth={2} aria-hidden="true" />
            </Link>
            <a href={EXTENSION} target="_blank" rel="noreferrer" className={s.btnGhost}>
              Install the extension
              <ArrowUpRight size={14} strokeWidth={2} aria-hidden="true" />
            </a>
          </>
        }
        note="Open source · server-enforced limits · no secret retention"
      />
    </SiteShell>
  );
}
