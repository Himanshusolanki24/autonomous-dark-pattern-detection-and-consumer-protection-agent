# Publish to the Chrome Web Store

Everything is built. The only remaining blocker is the developer account: Chrome
charges a one-time $5 registration fee and requires the account owner to accept
the terms. After that, upload and submit from the developer console.

For Microsoft Edge, see [`edge.md`](edge.md). Edge registration is free and uses
the same extension zip.

## What is ready

| Item | Location |
| --- | --- |
| Extension zip | `dist/trapkiller-extension-1.0.0.zip` |
| Version | `1.0.0` |
| SHA-256 | `690e6453501420de8d51274ad3a3eb43b43429c395c370adbcdb6dd207ed2518` |
| Store icon | `extension/icons/icon-128.png` |
| Screenshots (1280×800) | `docs/store/screenshots/01`–`04` |
| Listing copy | `docs/store/listing.md` |
| Privacy policy | https://autonomous-dark-pattern-detection-a.vercel.app/privacy |
| App | https://autonomous-dark-pattern-detection-a.vercel.app |

Rebuild the zip after any extension change:

```bash
npm run extension:package -- --app-url https://autonomous-dark-pattern-detection-a.vercel.app
```

Bump `version` in `extension/manifest.json` for every upload; the store rejects a
reused version.

## 1. Register the developer account

1. Open https://chrome.google.com/webstore/devconsole and sign in with the Google
   account that should own the listing.
2. Accept the developer agreement and pay the one-time $5 fee.
3. Complete the publisher profile (name and contact email are shown publicly).

## 2. Upload the item

1. Press **New item** and upload `dist/trapkiller-extension-1.0.0.zip`.
2. The item name comes from `manifest.json`
   (`TrapKiller — Dark Pattern & Auto-Cancel Guard`, 45 characters).
   Do not retype it differently in the listing.
3. Fill the listing from `docs/store/listing.md`:
   - Category: **Productivity**
   - Language: **English (United States)**
   - Short description and detailed description: copy the blocks as written
   - Store icon: `extension/icons/icon-128.png`
   - Screenshots, in order:
     1. `01-in-page-detection.png` — badges and the in-page pill
     2. `02-popup-connected.png` — paired popup with the tracked account
     3. `03-approval-gate.png` — side panel waiting for approval
     4. `04-connections.png` — web app connection code and saved account

## 3. Privacy practices

Use the exact answers in `docs/store/listing.md`:

- **Single purpose:** detect dark patterns and hand subscription cancellation to
  the agent with human approval before the final action.
- **Permission justifications:** storage, sidePanel, activeTab, scripting, and optional host
  permissions are each justified there.
- **Data usage:** authentication information and website content are collected;
  web history, financial info, health, location, and personal communications are
  not. No sale to third parties.
- **Privacy policy URL:** https://autonomous-dark-pattern-detection-a.vercel.app/privacy

## 4. Distribution and review

1. Visibility: **Public**, all regions.
2. Paste the reviewer test instructions from `docs/store/listing.md`. They use a
   free account and the built-in demo target; no payment or real subscription is
   needed.
3. Submit for review. Extension reviews usually take one to several days.

## 5. After approval

1. Copy the public listing URL.
2. Replace the homepage "Install from source" CTA
   (`src/components/home/HomePage.tsx`) with the store URL, and update the
   extension links in `README.md`.
3. Re-run `npm run typecheck && npm run lint && npm run build` and deploy.
4. Optional: submit the same zip to Microsoft Edge Add-ons
   (https://partner.microsoft.com/dashboard/microsoftedge), which has no fee.
   The MV3 build is already Edge-compatible.
