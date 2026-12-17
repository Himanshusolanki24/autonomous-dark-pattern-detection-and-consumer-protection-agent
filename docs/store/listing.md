# Chrome Web Store listing copy

Paste these into the Chrome Web Store developer console. Character limits are in
parentheses.

## Name (45)

`TrapKiller — Dark Pattern & Auto-Cancel Guard`

The store takes the item name from `manifest.json`, so this must stay in sync with
that file.

## Short description (132)

`Spot dark patterns in place and cancel subscriptions with an AI agent that stops for your approval before the final click.`

## Detailed description

```
TrapKiller finds manipulative design on the pages you already use, then helps you cancel the subscriptions you no longer want — without letting an automated agent make the final decision alone.

WHAT IT DOES

• Scans the page you are on for dark patterns: confirmshaming, false urgency, hidden costs, roach motel, drip pricing and more.
• Highlights each finding in place, with the phrase that triggered it.
• Saves an account page as a subscription you track.
• Starts a cancellation run against that account. The agent navigates the flow and stops on the final confirmation screen.
• Shows you the exact action it is about to take. You approve, reject or stop it.
• Runs a read-only inspection when you only want to know what is on the page.

HOW IT WORKS

The extension detects phrases locally in your browser. When you start a run, the TrapKiller app opens the target page in a controlled browser, plans the steps, and waits for your approval before the irreversible click. Page text is treated as data, never as instructions.

YOUR ACCOUNT

Sign in with a one-time pairing code from the TrapKiller web app, or with email and password. The extension stores a signed token, never your password. Each account only sees its own sessions, findings and subscription accounts.

PRIVACY

The local detector does not send page text anywhere. Page content is processed by the app only when you start a run or a scan. Proof screenshots are deleted after 7 days. Read the full policy at the privacy policy URL below.

TrapKiller is an independent project. It is not affiliated with the services you scan.
```

## Category

`Productivity` (alternative: `Tools`)

## Language

`English (United States)`

## Privacy policy URL

`https://autonomous-dark-pattern-detection-a.vercel.app/privacy`

Replace the host if the app moves.

## Single purpose

```
Detect manipulative dark patterns on web pages and let the user hand a subscription cancellation to the TrapKiller agent, with human approval before the final action.
```

## Permission justifications

**storage** — Store the signed-in session token, the app address and the active run id locally so the popup and side panel stay in sync.

**sidePanel** — Show the run console in Chrome's side panel: live agent events, the pending approval, and stop/reject controls.

**tabs** — Read the active tab's title and URL when the user opens the popup or side panel, so the user can add that account page or start a run against it. Also used to open the run console in a tab when Chrome refuses an automatic panel open.

**activeTab** — Same active-page read, limited to the moment the user invokes the extension.

**Host permissions (`http://*/*`, `https://*/*`)** — Dark patterns appear on whatever subscription or billing page the user opens; a fixed host list would miss most services. The content script reads page text locally to draw badges. It sends nothing to the server unless the user adds the page or starts a run.

## Data usage disclosures

- **Personally identifiable information:** yes — email address and optional display name for the account.
- **Authentication information:** yes — password hash and signed session token.
- **Website content:** yes — page text is analyzed locally; submitted page content is processed when the user starts a scan or agent run.
- **Web history:** no — only the active tab's URL, when the user opens the extension.
- **Personal communications, financial and payment information, health, location, user activity:** no.
- **Sale to third parties:** no.
- **Use for purposes unrelated to the single purpose:** no.

## Reviewer test instructions

```
1. Open https://autonomous-dark-pattern-detection-a.vercel.app and register a free account (no email verification is required).
2. Open Connections in the sidebar and press "Create connection code".
3. Load the extension, open the popup, paste the 8-character code and press Connect.
4. Visit https://autonomous-dark-pattern-detection-a.vercel.app/demo-target/account. The page shows two example dark patterns with badges.
5. Press "Add this page" in the popup, then "Open side panel".
6. In the side panel, start the cancellation for the saved account. The run reaches an approval screen; approve it to finish.
No payment or real subscription is required. The demo target is served by the app itself.
```

## Screenshots (1280×800)

Ready to upload from `docs/store/screenshots/`, in this order:

| # | File | What it shows |
|---|------|---------------|
| 1 | `01-in-page-detection.png` | The demo account page with two in-page badges, the TrapKiller pill, and "2 traps" counted. |
| 2 | `02-popup-connected.png` | The popup after pairing: current page, linked account, and the tracked subscription. |
| 3 | `03-approval-gate.png` | The side panel at the approval step, with the exact action and Approve / Reject controls. |
| 4 | `04-connections.png` | Connections in the web app: a one-time pairing code and a saved subscription account. |

Store rules allow up to 5 screenshots. At least one is required. Re-capture the raw
screenshots if the UI changes; the two composites were rendered at 1280×800 with
Playwright from the real popup and side-panel pages.

## Pre-submission checklist

- [x] App deployed on HTTPS and `/api/auth/config` returns 200.
- [x] Supabase resource restored and migration `006_auth_subscriptions.sql` applied.
- [x] `AUTH_JWT_SECRET` and `NEXT_PUBLIC_APP_URL` set in the hosting environment.
- [x] `npm run extension:package -- --app-url https://your-app` produces the zip.
- [x] `manifest.json` version bumped for every upload.
- [x] Zip has `manifest.json` at its root (the packaging script does this).
- [x] Privacy policy URL opens without signing in.
- [ ] Developer account registered and the $5 fee paid.
- [x] Listing screenshots captured at 1280×800 against production.
