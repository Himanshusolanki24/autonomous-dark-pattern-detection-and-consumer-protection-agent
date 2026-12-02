# TrapKiller browser extension

Manifest V3 extension for Chrome and Edge. It runs dark-pattern detection locally, highlights findings on the page, and hands subscription account pages to the TrapKiller agent for cancellation — with a human approval before the final click.

Plain JavaScript, no build step: load the folder unpacked and it runs.

## Install

1. Open `chrome://extensions` (or `edge://extensions`).
2. Turn on **Developer mode**.
3. Choose **Load unpacked** and select this `extension/` folder.
4. Start the TrapKiller app (`npm run dev` in the repository root).
5. In the app, open **Connections** and press **Create connection code**.
6. Open the extension popup, paste the 8-character code, and press **Connect**.

The app address defaults to `http://localhost:3000`. Change it under **Settings → App address** when the app runs elsewhere; a remote address must use `https://` because passwords and tokens travel over that connection. To sign in without a pairing code, use **Sign in with email instead** in the popup; the password is sent once to `/api/auth/login` and never stored.

## Build a store zip

The source tree points at localhost so unpacked development keeps working. The packaging script copies the extension, stamps the production app URL into `lib/api.js`, and writes a zip with `manifest.json` at its root:

```bash
npm run extension:package -- --app-url https://your-app.example.com
```

The result is `dist/trapkiller-extension-<version>.zip`. Upload that file in the Chrome Web Store developer console. Bump `version` in `manifest.json` for every upload. Store listing copy and permission justifications live in `docs/store/listing.md`.

## What each surface does

| Surface | Purpose |
| ------- | ------- |
| Content script (`content/`) | Runs the phrase rules on every page, highlights findings with badges, shows a shadow-DOM pill. Detection is local; nothing is uploaded. |
| Popup (`popup/`) | Connection state, current page summary, **Add this page**, subscription list, sign-out, and **Open side panel**. |
| Side panel (`sidepanel/`) | Run console: live events, stage progress, approval buttons, stop, detections, account management, connection settings. Also works as a normal tab when Chrome refuses an automatic panel open. |
| Service worker (`background/`) | Owns the JWT, talks to the API, opens the side panel, keeps the toolbar badge in sync. |

## Message protocol

All UI → background calls use `chrome.runtime.sendMessage` and return `{ ok: true, data }` or `{ ok: false, error: { message, status, code } }`.

| Message | Effect |
| ------- | ------ |
| `TK_GET_STATE` | Connection, user, app URL, active session, active tab |
| `TK_CONNECT_CODE` | Redeem a pairing code (`/api/auth/pair`) and store the JWT |
| `TK_CONNECT_PASSWORD` | Email/password sign-in (`/api/auth/login`) and store the JWT |
| `TK_DISCONNECT` | Remove the token and cached user |
| `TK_SET_APP_URL` | Validate and save the app origin |
| `TK_LIST_SUBSCRIPTIONS` / `TK_ADD_SUBSCRIPTION` / `TK_REMOVE_SUBSCRIPTION` | Subscription accounts |
| `TK_START_RUN` / `TK_START_CANCEL` | Start a cancellation or read-only inspection run |
| `TK_FETCH_SESSION` / `TK_FETCH_EVENTS` | Poll run state and event log |
| `TK_APPROVE` / `TK_REJECT` / `TK_STOP` | Human decisions |
| `TK_OPEN_SIDE_PANEL` | Open the side panel in a mode (`default`, `run`, `add`, `connect`) |
| `TK_DETECTIONS` | Content script reports a finding count for the badge |

The content script additionally answers `TK_GET_FINDINGS` with the current page's findings.

## Permissions

| Permission | Why |
| ---------- | --- |
| `storage` | Store the JWT, app URL and active session id |
| `sidePanel` | Run console beside the page |
| `tabs`, `activeTab` | Read the active tab's URL/title for "Add this page" and the agent handoff |
| `host_permissions: http/https` | Detect patterns on any site and call the TrapKiller API |

The extension does **not** request `cookies`, `history`, `webRequest`, or access to your passwords. It cannot read other extensions' storage or the app's HttpOnly cookie.

## Security model

- **No password storage.** Pairing exchanges a one-time code for a signed JWT. Email/password sign-in sends the password once and discards it.
- **Token isolation.** `chrome.storage.local.setAccessLevel("TRUSTED_CONTEXTS")` keeps the JWT out of content scripts; only extension pages and the service worker can read it.
- **Short-lived, revocable token.** The JWT is HS256-signed, valid for 7 days, and carries a `ver` claim. **Sign out everywhere** in the app bumps `token_version` and revokes every token, including the extension's.
- **Single-use pairing codes.** Codes are 8 characters from an unambiguous alphabet, expire after 5 minutes, and only a SHA-256 hash is stored. Redemption is a conditional update, so the first use wins.
- **Local detection.** The phrase table runs in the page; no page text leaves the browser unless you explicitly start an agent run or add the account.
- **Human approval.** Cancellation runs park on the final confirmation screen. Approve or reject in the run console; nothing clicks itself.
- **Least privilege in the app.** The server uses the service role for custom auth, so every API query filters by the authenticated user id. One account cannot read another's sessions, events, proofs or subscriptions.
- **Minimal account data.** Added account URLs are saved without query strings or fragments, so session ids and tracking parameters from a billing page do not land in the database.

## Known limitations

- Chrome/Edge only. Firefox supports MV3 differently (event pages, `browser.*`), so it is not wired up.
- The content-script detector is deliberately conservative and phrase-based. The web app's scanner and the agent remain the authority; the badge is a hint, not a verdict.
- Chrome requires a user gesture for `sidePanel.open()`. The popup opens the panel directly; a run started from the in-page pill opens the same console in a tab instead. Both support approval.
- The run console polls every 2 seconds while a run is active. Realtime would need a websocket or SSE endpoint.
- If the app is on `https://`, the extension must also be served from a secure context; mixed content is blocked by the browser, not by TrapKiller.
- The extension needs the app running. There is no offline queue.

## File map

```
manifest.json
background/service-worker.js   message router, token owner, badge
lib/api.js                     API client, storage helpers, error type
content/detector.js            phrase rules + structural checks
content/highlighter.js         shadow-DOM badges and action pill
content/content.css            zero-size shadow host
popup/                         connection + quick actions
sidepanel/                     run console + accounts + settings
icons/                         toolbar icons (16/32/48/128)
```
