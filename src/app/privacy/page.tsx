import type { Metadata } from "next";
import { SiteShell } from "@/components/site/SiteChrome";

export const metadata: Metadata = {
  title: "Privacy Policy — TrapKiller",
  description:
    "What TrapKiller collects, how the browser extension handles page content, and how to delete your data.",
};

const CONTACT_URL =
  "https://github.com/Himanshusolanki24/autonomous-dark-pattern-detection-and-consumer-protection-agent/issues";

const H2 =
  "mt-12 border-t border-white/[0.08] pt-8 font-display text-[20px] font-semibold tracking-[-0.015em] text-[#f7f8f8]";
const P = "mt-3 text-[14.5px] leading-7 text-[#9a9fa8]";

export default function PrivacyPage() {
  return (
    <SiteShell>
      <article className="mx-auto max-w-3xl px-6 pb-24 pt-[calc(72px+64px)] sm:pt-[calc(72px+96px)]">
        <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#ffd54a]">
          Legal / Privacy
        </p>
        <h1 className="mt-5 font-display text-[44px] font-semibold leading-[1.02] tracking-[-0.035em] text-[#f7f8f8] sm:text-[56px]">
          Privacy Policy
        </h1>
        <p className="mt-4 font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#8a8f98]">
          Last updated: 2 December 2026
        </p>

        <p className="mt-8 text-[15px] leading-7 text-[#9a9fa8]">
          TrapKiller is a browser extension and web app that detects manipulative dark
          patterns and helps you cancel subscriptions with a human approval step. This
          page explains what data the service handles and why.
        </p>

        <h2 className={H2}>What the extension does on your device</h2>
        <p className={P}>
          The extension scans the text of pages you visit in your browser to look for
          dark-pattern phrases. That scan runs locally. Page text is not sent to our
          servers unless you explicitly start an agent run or submit a page to the
          scanner.
        </p>

        <h2 className={H2}>What we collect when you create an account</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-[14.5px] leading-7 text-[#9a9fa8] marker:text-[#62666d]">
          <li>Your email address and an optional display name.</li>
          <li>
            A password hash created with scrypt and a unique random salt. We never store
            your password in plain text.
          </li>
          <li>
            Subscription accounts you add: service name, domain, account URL (query
            strings and fragments are removed), and optional account email, plan, price,
            currency and notes.
          </li>
          <li>
            Agent runs: target URL, goal, status, stage, events, detections, approvals,
            cancellation tasks and audit records.
          </li>
          <li>
            Proof screenshots captured during a run. They are stored in private object
            storage, served only to the account that owns the run through short-lived
            signed links, and deleted by a retention job after 7 days.
          </li>
        </ul>

        <h2 className={H2}>When page content leaves your browser</h2>
        <p className={P}>
          When you run a scan or start an agent run, the page content you submit is
          processed by our server. It may be sent to the configured language-model
          provider to classify patterns or plan the next step, and the target page may be
          visited by a browser so the agent can inspect it. If the run uses TinyFish
          cloud browsing, the target URL is sent to TinyFish. Pages you merely browse
          are not sent.
        </p>

        <h2 className={H2}>Cookies and tokens</h2>
        <p className={P}>
          The web app uses an HttpOnly session cookie and a CSRF cookie. The extension
          stores a signed JSON Web Token in{" "}
          <code className="rounded bg-white/[0.06] px-1.5 py-0.5 font-mono text-[12.5px] text-[#f7f8f8]">
            chrome.storage.local
          </code>
          , restricted to trusted extension contexts, and sends it as a bearer token. The
          extension never stores your password.
        </p>

        <h2 className={H2}>Service providers</h2>
        <p className={P}>
          We use Supabase for the database, Neo4j for the pattern graph, a
          language-model provider for classification and planning, and TinyFish for
          cloud browsing and page fetching. These providers process data only to supply
          those services. We do not sell personal data.
        </p>

        <h2 className={H2}>Retention and deletion</h2>
        <p className={P}>
          Proof screenshots are deleted after 7 days. Account, subscription and run
          records are kept until you ask us to delete them. To delete your account and
          associated data, open an issue at the contact link below from the email address
          on the account.
        </p>

        <h2 className={H2}>Security</h2>
        <p className={P}>
          Production traffic uses HTTPS. Passwords are hashed with scrypt and verified in
          constant time. Session tokens are signed and can be revoked. Database access is
          restricted to the server, and every query is scoped to the authenticated user.
        </p>

        <h2 className={H2}>Children</h2>
        <p className={P}>
          TrapKiller is not directed to children under 16, and we do not knowingly
          collect their personal data.
        </p>

        <h2 className={H2}>Changes</h2>
        <p className={P}>
          If this policy changes materially, the new version will be posted on this page
          with a new date.
        </p>

        <h2 className={H2}>Contact</h2>
        <p className={P}>
          Privacy questions and deletion requests:{" "}
          <a
            className="font-medium text-[#ffd54a] underline decoration-[#ffd54a]/40 underline-offset-4 hover:decoration-[#ffd54a]"
            href={CONTACT_URL}
            rel="noreferrer"
            target="_blank"
          >
            open an issue in the TrapKiller repository
          </a>
          .
        </p>
      </article>
    </SiteShell>
  );
}
