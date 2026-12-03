import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy Policy — TrapKiller",
  description:
    "What TrapKiller collects, how the browser extension handles page content, and how to delete your data.",
};

const CONTACT_URL =
  "https://github.com/Himanshusolanki24/autonomous-dark-pattern-detection-and-consumer-protection-agent/issues";

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-zinc-950 px-6 py-16 text-zinc-300">
      <article className="mx-auto max-w-3xl">
        <Link href="/" className="text-sm text-amber-400 hover:text-amber-300">
          ← Back to TrapKiller
        </Link>

        <h1 className="mt-8 text-4xl font-semibold tracking-tight text-zinc-50">
          Privacy Policy
        </h1>
        <p className="mt-3 text-sm text-zinc-500">Last updated: 2 December 2026</p>

        <p className="mt-8 leading-7">
          TrapKiller is a browser extension and web app that detects manipulative dark
          patterns and helps you cancel subscriptions with a human approval step. This
          page explains what data the service handles and why.
        </p>

        <h2 className="mt-10 text-xl font-semibold text-zinc-100">
          What the extension does on your device
        </h2>
        <p className="mt-3 leading-7">
          The extension scans the text of pages you visit in your browser to look for
          dark-pattern phrases. That scan runs locally. Page text is not sent to our
          servers unless you explicitly start an agent run or submit a page to the
          scanner.
        </p>

        <h2 className="mt-10 text-xl font-semibold text-zinc-100">
          What we collect when you create an account
        </h2>
        <ul className="mt-3 list-disc space-y-2 pl-6 leading-7">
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

        <h2 className="mt-10 text-xl font-semibold text-zinc-100">
          When page content leaves your browser
        </h2>
        <p className="mt-3 leading-7">
          When you run a scan or start an agent run, the page content you submit is
          processed by our server. It may be sent to the configured language-model
          provider to classify patterns or plan the next step, and the target page may be
          visited by a browser so the agent can inspect it. If the run uses TinyFish
          cloud browsing, the target URL is sent to TinyFish. Pages you merely browse
          are not sent.
        </p>

        <h2 className="mt-10 text-xl font-semibold text-zinc-100">
          Cookies and tokens
        </h2>
        <p className="mt-3 leading-7">
          The web app uses an HttpOnly session cookie and a CSRF cookie. The extension
          stores a signed JSON Web Token in <code>chrome.storage.local</code>, restricted
          to trusted extension contexts, and sends it as a bearer token. The extension
          never stores your password.
        </p>

        <h2 className="mt-10 text-xl font-semibold text-zinc-100">Service providers</h2>
        <p className="mt-3 leading-7">
          We use Supabase for the database, Neo4j for the pattern graph, a
          language-model provider for classification and planning, and TinyFish for
          cloud browsing and page fetching. These providers process data only to supply
          those services. We do not sell personal data.
        </p>

        <h2 className="mt-10 text-xl font-semibold text-zinc-100">Retention and deletion</h2>
        <p className="mt-3 leading-7">
          Proof screenshots are deleted after 7 days. Account, subscription and run
          records are kept until you ask us to delete them. To delete your account and
          associated data, open an issue at the contact link below from the email address
          on the account.
        </p>

        <h2 className="mt-10 text-xl font-semibold text-zinc-100">Security</h2>
        <p className="mt-3 leading-7">
          Production traffic uses HTTPS. Passwords are hashed with scrypt and verified in
          constant time. Session tokens are signed and can be revoked. Database access is
          restricted to the server, and every query is scoped to the authenticated user.
        </p>

        <h2 className="mt-10 text-xl font-semibold text-zinc-100">Children</h2>
        <p className="mt-3 leading-7">
          TrapKiller is not directed to children under 16, and we do not knowingly
          collect their personal data.
        </p>

        <h2 className="mt-10 text-xl font-semibold text-zinc-100">Changes</h2>
        <p className="mt-3 leading-7">
          If this policy changes materially, the new version will be posted on this page
          with a new date.
        </p>

        <h2 className="mt-10 text-xl font-semibold text-zinc-100">Contact</h2>
        <p className="mt-3 leading-7">
          Privacy questions and deletion requests:{" "}
          <a
            className="text-amber-400 hover:text-amber-300"
            href={CONTACT_URL}
            rel="noreferrer"
            target="_blank"
          >
            open an issue in the TrapKiller repository
          </a>
          .
        </p>
      </article>
    </main>
  );
}
