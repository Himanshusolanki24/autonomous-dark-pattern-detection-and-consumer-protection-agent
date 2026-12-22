# Publish to Microsoft Edge Add-ons

Edge Add-ons uses the same Manifest V3 package as Chrome. Registration is free,
but it runs through Microsoft Partner Center and needs a Microsoft account. The
extension code does not need Edge-specific changes.

## What is ready

| Item | Location |
| --- | --- |
| Extension zip | `dist/trapkiller-extension-1.0.0.zip` |
| Version | `1.0.0` |
| SHA-256 | `690e6453501420de8d51274ad3a3eb43b43429c395c370adbcdb6dd207ed2518` |
| Store logo (300×300) | `docs/store/edge-logo-300.png` |
| Logo source (SVG) | `docs/store/edge-logo.svg` |
| Screenshots (1280×800) | `docs/store/screenshots/01`–`04` |
| Listing copy | `docs/store/listing.md` |
| Privacy policy | https://autonomous-dark-pattern-detection-a.vercel.app/privacy |
| App | https://autonomous-dark-pattern-detection-a.vercel.app |

Rebuild the zip after any extension change:

```bash
npm run extension:package -- --app-url https://autonomous-dark-pattern-detection-a.vercel.app
```

Bump `version` in `extension/manifest.json` before every upload. Edge, like
Chrome, rejects a version that was already submitted.

## 1. Register as an Edge developer (free)

1. Open the Partner Center Edge sign-in page:
   https://partner.microsoft.com/dashboard/microsoftedge/public/login
2. Sign in with a Microsoft account (Outlook.com, Live.com, Hotmail.com) or with
   GitHub. A work or school Microsoft Entra account cannot be the primary owner;
   link Entra later if you need multiple users.
3. If the registration form does not open automatically, go to **Account
   settings → Programs → Microsoft Edge → Get started**.
4. Fill the form:
   - **Account country/region:** where you live. This is permanent.
   - **Account type:** **Individual**. This is right for a solo developer and
     verifies faster than a company account. It is also permanent.
   - **Publisher display name:** the public name on the listing. `TrapKiller`
     is available; maximum 50 characters.
   - **Contact info:** an email Microsoft can use for account issues.
   - Accept the developer agreement and finish.
5. Wait for enrollment verification. Individual accounts are usually verified in
   minutes to a couple of days. You can open the dashboard while it is pending,
   but you cannot publish until it completes.

There is **no $5 fee** for Edge. Do not pay anything on a page that asks for a
card during Edge registration.

## 2. Create the extension and upload the package

1. Open https://partner.microsoft.com/dashboard and choose the **Edge** workspace.
2. Press **Create new extension**.
3. Upload `dist/trapkiller-extension-1.0.0.zip`.
4. Fix any package validation error before continuing. The manifest name,
   version and description are read from the zip.
5. Open **Packages** and confirm version `1.0.0`, then press **Continue**.

The manifest must keep the name
`TrapKiller — Dark Pattern & Auto-Cancel Guard` and the 122-character
description. Both are already set and under the store limits.

## 3. Availability

- **Visibility:** Public.
- **Markets:** all markets (default), unless you want to restrict them.

Press **Save & continue**.

## 4. Properties

| Field | Value |
| --- | --- |
| Category | Productivity |
| Website | https://autonomous-dark-pattern-detection-a.vercel.app |
| Support contact | https://github.com/Himanshusolanki24/autonomous-dark-pattern-detection-and-consumer-protection-agent/issues |
| Mature content | No |

Press **Save & continue**.

## 5. Privacy

### Single purpose

```
Detect manipulative dark patterns on web pages and help the user cancel a subscription in their own browser, with human approval before the final action.
```

### Permission justifications

**storage** — Store the signed-in session token, the app address, and the state and history of runs on this device.

**sidePanel** — Show the current step, the button waiting for approval, and the stop control beside the page.

**activeTab** — Read the title, URL and text of the page the user opens the popup on, so they can check it once, add it as an account, or start a run.

**scripting** — Run the packaged detector on the page the user asked to check and on sites they have allowed, and press buttons for them during a cancellation they started.

**Optional host permissions (`http://*/*`, `https://*/*`)** — No site can be read at install. When the user turns on "Always check" or starts a cancellation, the browser asks for that one site. Access for a cancellation is removed when it ends. The wide pattern is only the set the user may choose from: dark patterns appear on whatever billing page they use, so a fixed list would miss most services. Page text is read locally and is not sent to the server.

### Remote code

Select **No, I am not using remote code**. The package ships all of its
JavaScript; it does not load scripts from a server.

### Data usage

Select the categories that match the declarations below:

- **Authentication information:** yes — email and a password hash to create and
  secure the account.
- **Website content:** yes — page text is analyzed locally; submitted page
  content is processed when the user starts a scan in the web app.
- **Personally identifiable information:** yes — the account email.
- **Web history:** no — only the active tab's URL, when the user opens the
  extension.
- **Personal communications, financial and payment information, health,
  location, user activity:** no.
- **Sale to third parties:** no.
- **Use for purposes unrelated to the single purpose:** no.

Tick every certification statement that confirms the declarations above.

### Privacy policy URL

```
https://autonomous-dark-pattern-detection-a.vercel.app/privacy
```

Press **Save & continue**.

## 6. Store listing

Open **Store listings → English (United States) → Edit details**.

| Field | Value |
| --- | --- |
| Extension name | Read from the manifest; do not retype |
| Description | Detailed description from `docs/store/listing.md` (250–10,000 characters) |
| Extension logo | `docs/store/edge-logo-300.png` |
| Small promotional tile | Optional; skip |
| Large promotional tile | Optional; skip |
| Screenshots | `01-in-page-detection.png`, `02-popup-connected.png`, `03-approval-gate.png`, `04-connections.png` — in that order |
| YouTube video | Skip |
| Short description | Read from the manifest; do not retype |
| Search terms | `dark patterns`, `cancel subscription`, `subscription tracker`, `consumer protection`, `confirmshaming` |

Edge accepts up to 6 screenshots at exactly 1280×800 or 640×480. All four
existing screenshots are 1280×800.

Press **Save draft**, then confirm the language status says **Complete**.

## 7. Certification notes and publish

Press **Publish** in the upper right, paste these notes, then press **Publish**
again:

```
TrapKiller is a dark-pattern detector and subscription cancellation assistant.

TEST ACCOUNT
1. Open https://autonomous-dark-pattern-detection-a.vercel.app and register a free account. No email verification is required.
2. Open Connections in the sidebar and press "Create connection code".
3. Load the extension, open the popup, press "Accounts and settings", paste the 8-character code and press Connect.
4. Visit https://autonomous-dark-pattern-detection-a.vercel.app/demo-target/account. The page shows two example dark patterns with badges.
5. Press "Cancel it for me" in the popup, then "Start" in the side panel, and allow the site.
6. The run stops and shows the button it wants to press. Press "Yes, click it" to finish.

No payment or real subscription is required. The demo target is served by the app itself. The extension scans page text locally; only button names are sent, and only when the user asks for help.
```

Certification can take up to seven business days. The dashboard status changes
to **In the Store** when the listing is live.

## 8. After approval

1. Copy the public Edge Add-ons listing URL.
2. Add it next to the Chrome link on the homepage and in `README.md` once the
   Chrome listing is also live. The current CTA still reads "Install from source".
3. Keep both store packages on the same version. When you change the extension,
   bump `extension/manifest.json`, rebuild the zip, and upload it to both stores.

## Troubleshooting

- **"This package is invalid" / manifest error:** re-run the packaging script and
  confirm `manifest.json` is at the root of the zip, not inside a folder.
- **Publish button is grey:** at least one language row must show **Complete**,
  including the description and the 300×300 logo.
- **Registration blocked:** use a personal Microsoft account, choose Individual,
  and avoid a work/school account as the primary owner. If verification stalls,
  reply in the Partner Center support flow with the case/reference number shown
  on the registration page.
- **Extension installs but the sidebar is empty:** Edge must be version 114 or
  newer for the `sidePanel` API. Update Edge and reload the extension.
