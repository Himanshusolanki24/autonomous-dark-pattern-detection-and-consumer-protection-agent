// =============================================================================
// Homepage product stages.
//
// These are static, aria-hidden product illustrations. They contain no real
// controls, so every "button" is a styled span. All data is illustrative.
// =============================================================================

import {
  AlertTriangle,
  BadgeCheck,
  Check,
  Clock3,
  LayoutGrid,
  Link2,
  Lock,
  PlayCircle,
  ScanLine,
  Shield,
  X,
} from "lucide-react";
import s from "./home.module.css";

/* ── Shared chrome ───────────────────────────────────────────────────────── */

function WindowBar({ url, live = false }: { url: string; live?: boolean }) {
  return (
    <div className={s.windowBar}>
      <div className={s.traffic} aria-hidden="true">
        <i />
        <i />
        <i />
      </div>
      <div className={s.urlBar}>
        <Lock size={8} strokeWidth={2} aria-hidden="true" />
        {url}
      </div>
      {live ? (
        <span className={s.live}>
          <span className={s.liveDot} />
          Live
        </span>
      ) : (
        <span className={s.live} aria-hidden="true">
          <span className={s.liveDot} />
          Ready
        </span>
      )}
    </div>
  );
}

/* ── Hero: run console ───────────────────────────────────────────────────── */

const RUN_STEPS = [
  { title: "Opened account settings", meta: "netflix.com · 09:41:02", state: "done" },
  { title: "Found the cancellation flow", meta: "3 screens · 09:41:18", state: "done" },
  { title: "Retention offer detected", meta: "Confirmshaming · 09:41:26", state: "flag" },
  { title: "Confirm cancellation", meta: "Frozen · awaiting your approval", state: "wait" },
] as const;

const RUN_FINDINGS = [
  { tag: "Confirmshaming", quote: "“Wait! Get 2 months at ₹0.”", severity: "Medium", tone: "med" },
  { tag: "Obstruction", quote: "“Call us to cancel your plan.”", severity: "High", tone: "high" },
  { tag: "False urgency", quote: "“This offer ends in 04:59.”", severity: "Low", tone: "low" },
] as const;

function StepIcon({ state }: { state: "done" | "flag" | "wait" }) {
  if (state === "done") {
    return (
      <span className={`${s.stepIcon} ${s.stepDone}`}>
        <Check size={9} strokeWidth={2.6} aria-hidden="true" />
      </span>
    );
  }
  if (state === "flag") {
    return (
      <span className={`${s.stepIcon} ${s.stepFlag}`}>
        <AlertTriangle size={9} strokeWidth={2.4} aria-hidden="true" />
      </span>
    );
  }
  return (
    <span className={`${s.stepIcon} ${s.stepWait}`}>
      <Lock size={8} strokeWidth={2.2} aria-hidden="true" />
    </span>
  );
}

export function RunConsole() {
  return (
    <div className={s.window} aria-hidden="true">
      <WindowBar url="app.trapkiller.dev/runs/1842" live />

      <div className={s.console}>
        <aside className={s.consoleSide}>
          <div className={s.sideBrand}>
            <span className={s.sideMark}>
              <Shield size={11} strokeWidth={2.6} />
            </span>
            TrapKiller
          </div>

          <div className={s.sideGroup}>
            <span className={s.sideLabel}>Workspace</span>
            <div className={s.sideItem}>
              <LayoutGrid /> Overview
            </div>
            <div className={s.sideItem}>
              <ScanLine /> Scanner
            </div>
            <div className={`${s.sideItem} ${s.sideItemActive}`}>
              <PlayCircle /> Runs <span className={s.sideCount}>1</span>
            </div>
            <div className={s.sideItem}>
              <Link2 /> Connections
            </div>
          </div>

          <div className={s.sideStatus}>
            <span className={s.pulse} />
            <span className={s.sideStatusText}>
              Agent paused
              <small>Waiting for approval</small>
            </span>
          </div>
        </aside>

        <div className={s.consoleMain}>
          <div className={s.consoleHead}>
            <div>
              <p className={s.crumb}>Runs / Netflix</p>
              <p className={s.consoleTitle}>Cancel Netflix Standard</p>
            </div>
            <span className={s.statusAmber}>
              <Clock3 size={8} strokeWidth={2.4} />
              Awaiting approval
            </span>
          </div>

          <div className={s.consoleGrid}>
            <div className={s.timeline}>
              <p className={s.panelLabel}>Run timeline</p>
              {RUN_STEPS.map((step) => (
                <div key={step.title} className={s.step}>
                  <StepIcon state={step.state} />
                  <div>
                    <p className={s.stepTitle}>{step.title}</p>
                    <p className={s.stepMeta}>{step.meta}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className={s.evidencePanel}>
              <div className={s.evidenceHead}>
                <p className={s.panelLabel}>Evidence</p>
                <span className={s.evidenceCount}>3 findings</span>
              </div>
              {RUN_FINDINGS.map((finding) => (
                <div key={finding.tag} className={s.evidenceItem}>
                  <div className={s.evidenceTop}>
                    <span className={s.evidenceTag}>{finding.tag}</span>
                    <span
                      className={`${s.evidenceSeverity} ${
                        finding.tone === "high" ? s.sevHigh : finding.tone === "med" ? s.sevMed : s.sevLow
                      }`}
                    >
                      {finding.severity}
                    </span>
                  </div>
                  <p className={s.evidenceQuote}>{finding.quote}</p>
                </div>
              ))}
            </div>
          </div>

          <div className={s.approvalDock}>
            <span className={s.approvalIcon}>
              <Lock size={12} strokeWidth={2.2} />
            </span>
            <div className={s.approvalCopy}>
              <p>Final action frozen</p>
              <span>Confirm cancellation · netflix.com</span>
            </div>
            <div className={s.approvalActions}>
              <span className={s.rejectBtn}>Reject</span>
              <span className={s.approveBtn}>Approve</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── Detection stage ─────────────────────────────────────────────────────── */

export function DetectionStage() {
  return (
    <div className={s.window} aria-hidden="true">
      <WindowBar url="app.trapkiller.dev/scanner" />

      <div className={s.splitWindow}>
        <div className={s.pagePane}>
          <div className={s.pageBar}>
            <i />
            <i />
            <i />
            shop.northline.in/checkout
          </div>

          <div className={s.pageBody}>
            <div className={s.shopHead}>
              <span className={s.shopBrand}>Northline Supply</span>
              <span className={s.shopStep}>Checkout · Step 2 of 3</span>
            </div>

            <div className={s.shopGrid}>
              <div>
                <p className={s.summaryTitle}>Order summary</p>
                <div className={s.summaryRow}>
                  <span>Studio Headphones</span>
                  <strong>₹8,999</strong>
                </div>
                <div className={s.summaryRow}>
                  <span>Shipping</span>
                  <strong>₹0</strong>
                </div>
                <div className={s.summaryRow}>
                  <span>Service fee</span>
                  <strong>₹249</strong>
                </div>
                <div className={s.summaryTotal}>
                  <span>Total</span>
                  <span>₹9,248</span>
                </div>
              </div>

              <div>
                <p className={s.checkTitle}>Complete your order</p>
                <p className={s.checkCopy}>
                  <span className={s.highlight}>
                    Only 2 left at this price.
                    <span className={s.highlightTag}>01 urgency</span>
                  </span>
                </p>
                <p className={s.checkCopy}>
                  <span className={s.highlight}>
                    No thanks, I prefer to pay full price.
                    <span className={s.highlightTag}>02 shaming</span>
                  </span>
                </p>

                <div className={s.checkRow}>
                  <span className={s.fakeCheck}>
                    <Check size={7} strokeWidth={3} />
                  </span>
                  <span>
                    <span className={s.highlight}>
                      Add 12-month protection for ₹999
                      <span className={s.highlightTag}>03 default</span>
                    </span>
                  </span>
                </div>

                <div className={s.orderBtn}>Place order · ₹9,248</div>
              </div>
            </div>
          </div>
        </div>

        <aside className={s.evidencePane}>
          <div className={s.paneHead}>
            <p className={s.paneTitle}>Page evidence</p>
            <span className={s.paneCount}>3 found</span>
          </div>

          <div className={s.finding}>
            <span className={s.findingNum}>01</span>
            <div>
              <p className={s.findingTag}>False urgency</p>
              <p className={s.findingQuote}>“Only 2 left at this price.”</p>
              <p className={s.findingRule}>CCPA · urgency · medium</p>
            </div>
          </div>

          <div className={s.finding}>
            <span className={s.findingNum}>02</span>
            <div>
              <p className={s.findingTag}>Confirmshaming</p>
              <p className={s.findingQuote}>“No thanks, I prefer to pay full price.”</p>
              <p className={s.findingRule}>CCPA · shaming · high</p>
            </div>
          </div>

          <div className={s.finding}>
            <span className={s.findingNum}>03</span>
            <div>
              <p className={s.findingTag}>Sneaking</p>
              <p className={s.findingQuote}>Pre-checked protection plan at checkout.</p>
              <p className={s.findingRule}>CCPA · default · high</p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

/* ── Approval stage ──────────────────────────────────────────────────────── */

export function ApprovalStage() {
  return (
    <div className={s.window} aria-hidden="true">
      <WindowBar url="netflix.com/cancelplan" />

      <div className={s.splitWindow}>
        <div className={`${s.pagePane} ${s.pagePaneDark}`}>
          <div className={s.cancelPage}>
            <div className={s.cancelHead}>
              <span className={s.shopBrand} style={{ letterSpacing: "0.08em" }}>
                NETFLIX
              </span>
              <span className={s.cancelSteps}>
                <i className={`${s.cancelStep} ${s.cancelStepDone}`} />
                <i className={`${s.cancelStep} ${s.cancelStepDone}`} />
                <i className={`${s.cancelStep} ${s.cancelStepActive}`} />
                <i className={s.cancelStep} />
              </span>
            </div>

            <div className={s.cancelBody}>
              <p className={s.cancelTitle}>We&apos;re sorry to see you go.</p>
              <p className={s.cancelCopy}>
                Before you cancel, here is an offer we think you&apos;ll like.
              </p>

              <div className={s.offerCard}>
                <p className={s.offerTag}>Retention offer · detected</p>
                <p className={s.offerTitle}>Get 2 months at ₹0.</p>
                <p className={s.offerCopy}>
                  Keep your Standard plan and pay nothing for the next two months.
                </p>
                <div className={s.offerActions}>
                  <span className={s.keepBtn}>Claim offer</span>
                  <span className={s.continueLink}>No thanks, continue cancellation</span>
                </div>
              </div>

              <div className={s.finalBtn}>
                <Lock size={9} strokeWidth={2.2} />
                Finish cancellation
              </div>
            </div>
          </div>
        </div>

        <aside className={s.approvalCard}>
          <p className={s.approvalLabel}>Approval required</p>
          <p className={s.approvalTitle}>Confirm cancellation</p>

          <div className={s.approvalRows}>
            <div className={s.approvalRow}>
              <span>Service</span>
              <span>Netflix</span>
            </div>
            <div className={s.approvalRow}>
              <span>Plan</span>
              <span>Standard · ₹649/mo</span>
            </div>
            <div className={s.approvalRow}>
              <span>Effective</span>
              <span>Immediately</span>
            </div>
            <div className={s.approvalRow}>
              <span>Offer</span>
              <span>Declined</span>
            </div>
          </div>

          <p className={s.approvalNote}>
            The agent will click the final confirmation button. This action cannot be undone.
          </p>

          <div className={s.approvalBtns}>
            <span className={s.rejectWide}>
              <X size={9} strokeWidth={2.4} style={{ marginRight: 4 }} />
              Reject
            </span>
            <span className={s.approveWide}>
              <Check size={9} strokeWidth={2.8} />
              Approve &amp; cancel
            </span>
          </div>
        </aside>
      </div>
    </div>
  );
}

/* ── Audit stage ─────────────────────────────────────────────────────────── */

const AUDIT_ROWS = [
  { time: "09:41:02", actor: "agent", event: "Opened account settings", result: "ok" },
  { time: "09:41:18", actor: "agent", event: "Located cancellation flow", result: "ok" },
  { time: "09:41:26", actor: "agent", event: "Flagged confirmshaming", result: "ok" },
  { time: "09:41:31", actor: "human", event: "Approved final click", result: "ok" },
  { time: "09:41:34", actor: "agent", event: "Confirmed cancellation", result: "ok" },
  { time: "09:41:35", actor: "system", event: "Captured verification proof", result: "ok" },
] as const;

export function AuditStage() {
  return (
    <div className={s.window} aria-hidden="true">
      <WindowBar url="app.trapkiller.dev/runs/1842/audit" />

      <div className={s.auditWindow}>
        <div className={s.auditTable}>
          <div className={s.auditHeadRow}>
            <span>Time</span>
            <span>Actor</span>
            <span>Event</span>
            <span>Result</span>
          </div>

          {AUDIT_ROWS.map((row) => (
            <div key={row.time} className={s.auditRow}>
              <span className={s.auditTime}>{row.time}</span>
              <span className={s.auditActor}>{row.actor}</span>
              <span className={s.auditEvent}>{row.event}</span>
              <span className={s.auditResult}>
                <span className={s.okDot} />
                {row.result}
              </span>
            </div>
          ))}
        </div>

        <aside className={s.proofCard}>
          <p className={s.panelLabel}>Verification proof</p>
          <div className={s.proofThumb}>
            <span className={s.proofCheck}>
              <BadgeCheck size={15} strokeWidth={2.2} />
            </span>
            <p className={s.proofTitle}>Cancellation confirmed</p>
            <p className={s.proofCopy}>Netflix · 03 Dec 2026 · 09:41</p>
          </div>
          <div className={s.proofMeta}>
            <p className={s.panelLabel}>SHA-256</p>
            <p className={s.proofHash}>8f2c 41d0 9ab7 e615 3c88 07f4 b2a9 5de1</p>
            <p className={s.proofExpiry}>Retained for 7 days, then deleted.</p>
          </div>
        </aside>
      </div>
    </div>
  );
}


