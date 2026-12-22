# Chrome Web Store listing copy

Paste these into the Chrome Web Store developer console. Character limits are in
parentheses.

## Name (45)

`TrapKiller — Dark Pattern & Auto-Cancel Guard`

The store takes the item name from `manifest.json`, so this must stay in sync with
that file.

## Short description (132)

`Spot dark patterns on a page and cancel subscriptions in your own browser. It asks you before the last click.`

## Detailed description

```
TrapKiller finds manipulative design on the pages you already use, then helps you cancel the subscriptions you no longer want — without letting an automated agent make the final decision alone.

WHAT IT DOES

• Scans the page you are on for dark patterns: confirmshaming, false urgency, hidden costs, roach motel, drip pricing and more.
• Highlights each finding in place, with the phrase that triggered it.
• Saves an account page as a subscription you track.
• Cancels in your own tab, where you are already signed in. It clicks through the pages and stops before any button that could end your plan.
• Shows you the exact button it wants to press. You say yes, or stop it.
• Tells you what left your device. Usually that is nothing.

HOW IT WORKS

Everything happens in your browser. The extension reads the buttons on the page, picks the one that leads out, and waits for your approval before the irreversible click. It never types for you, and it hands over when a page wants a password or card. If it gets stuck, you can send the button names to TrapKiller for help, after seeing the list.

YOUR ACCOUNT

You do not need one to check pages or cancel. Connect one, with a one-time code or email and password, to keep a list of your subscriptions. The extension stores a signed token, never your password. Each account only sees its own sessions, findings and subscription accounts.

PRIVACY

TrapKiller cannot read any site when you install it. Check one page at a time, or allow the sites you choose. Page text is never sent anywhere by the extension. Access borrowed for a cancellation is given back when it ends. Read the full policy at the privacy policy URL below.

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
Detect manipulative dark patterns on web pages and help the user cancel a subscription in their own browser, with human approval before the final action.
```

## Permission justifications

**storage** — Store the signed-in session token, the app address, and the state and history of runs on this device.

**sidePanel** — Show the current step, the button waiting for approval, and the stop control beside the page.

**activeTab** — Read the title, URL and text of the page the user opens the popup on, so they can check it once, add it as an account, or start a run.

**scripting** — Run the packaged detector on the page the user asked to check and on sites they have allowed, and press buttons for them during a cancellation they started.

**Optional host permissions (`http://*/*`, `https://*/*`)** — No site can be read at install. When the user turns on "Always check" or starts a cancellation, Chrome asks for that one site. Access for a cancellation is removed when it ends. The wide pattern is only the set the user may choose from: dark patterns appear on whatever billing page they use, so a fixed list would miss most services. Page text is read locally and is not sent to the server.

## Data usage disclosures

- **Personally identifiable information:** yes — email address and optional display name for the account.
- **Authentication information:** yes — password hash and signed session token.
- **Website content:** yes — page text is analyzed locally. Button names are sent only when the user asks for help and has seen the list.
- **Web history:** no — only the active tab's URL, when the user opens the extension.
- **Personal communications, financial and payment information, health, location, user activity:** no.
- **Sale to third parties:** no.
- **Use for purposes unrelated to the single purpose:** no.

## Reviewer test instructions

```
1. Open https://autonomous-dark-pattern-detection-a.vercel.app and register a free account (no email verification is required).
2. Open Connections in the sidebar and press "Create connection code".
3. Load the extension, open the popup, press "Accounts and settings", paste the 8-character code and press Connect.
4. Visit https://autonomous-dark-pattern-detection-a.vercel.app/demo-target/account, open the popup and press "Check this page". The page shows two example dark patterns with badges.
5. Press "Cancel it for me" in the popup, then "Start" in the side panel, and allow the site.
6. The run stops and shows the button it wants to press. Press "Yes, click it" to finish.
No payment or real subscription is required. The demo target is served by the app itself.
```

## Screenshots (1280×800)

**Screenshots 1 to 3 show the 1.1 design. Capture them again before uploading 1.2.**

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
