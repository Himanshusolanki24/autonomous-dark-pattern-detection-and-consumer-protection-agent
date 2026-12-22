# TrapKiller browser extension

Manifest V3 extension for Chrome and Edge. It finds dark patterns on a page and cancels subscriptions in the tab where you are already signed in. Both happen on the device, and it asks you before any button that could end the subscription.

Plain JavaScript, no build step: load the folder unpacked and it runs.

## Install

1. Open `chrome://extensions` (or `edge://extensions`).
2. Turn on **Developer mode**.
3. Choose **Load unpacked** and select this `extension/` folder.

That is enough to check pages and cancel. To keep a list of subscriptions, start the TrapKiller app (`npm run dev` in the repository root), press **Create connection code** under **Connections**, and paste it in the side panel under **Settings**.

The app address defaults to `http://localhost:3000`. Change it under **Settings → TrapKiller address** when the app runs elsewhere; a remote address must use `https://` because passwords and tokens travel over that connection. To sign in without a pairing code, use **Use email and password** in the side panel. Accounts that only have a passkey connect with a code; the password is sent once to `/api/auth/login` and never stored.

## Build a store zip

The source tree points at localhost so unpacked development keeps working. The packaging script copies the extension, stamps the production app URL into `lib/api.js`, and writes a zip with `manifest.json` at its root:

```bash
npm run extension:package -- --app-url https://your-app.example.com
```

The result is `dist/trapkiller-extension-<version>.zip`. Upload that file in the Chrome Web Store developer console. Bump `version` in `manifest.json` for every upload. Store listing copy and permission justifications live in `docs/store/listing.md`.

## What each part does

| Part | Purpose |
| ---- | ------- |
| Popup (`popup/`) | Check the page, see its traps, allow the site, or go to the side panel to cancel. |
| Side panel (`sidepanel/`) | Watch and steer a run, keep a list of subscriptions, change settings. Opens as a normal tab when the browser refuses a panel. |
| Service worker (`background/`) | Owns the session token, runs the agent, talks to the API, keeps the toolbar badge in sync. |
| Agent (`lib/agent.js`, `lib/planner.js`, `content/page.js`) | Reads the buttons, decides, clicks. |
| On-page marks (`content/`) | Highlights findings and shows a small card in a shadow root. |

## How a run works

1. The browser asks for access to that one site, unless it is allowed already. Access is given back when the run ends.
2. `content/page.js` lists the visible buttons and links. If a dialog is open, only its buttons count.
3. `lib/planner.js` picks the next one from its words, on the device.
   - A plain link to a cancellation page is followed.
   - Anything that could end the subscription waits for a yes: every cancel **button**, and every step on a page that sounds final. The approval covers that one label on that one page. If the button changes, it asks again.
   - Buttons that keep, pause, upgrade or buy are never picked.
4. It stops and hands over when a page wants a password, code or card, when no button fits, or after 15 clicks.
5. A run counts as cancelled only when a button was approved **and** the page then says so.

**Asking for help.** When it is stuck, a connected user can press **See what would be sent**, look at the redacted list of button names, and send it to `/api/agent/suggest`. The answer is a suggestion that still needs approval. No address, page text or picture is sent, and the server stores nothing.

## Messages

Extension pages call the service worker with `chrome.runtime.sendMessage` and get `{ ok: true, data }` or `{ ok: false, error: { message, status, code } }`. Scripts on web pages may send only `TK_DETECTIONS` and `TK_OPEN_SIDE_PANEL`; anything else from them is refused.

| Message | Effect |
| ------- | ------ |
| `TK_GET_STATE` | Connection, user, app address, current tab, current run |
| `TK_CHECK_TAB` | Run the detector on one open tab |
| `TK_CONNECT_CODE` / `TK_CONNECT_PASSWORD` / `TK_DISCONNECT` | Account connection |
| `TK_SET_APP_URL` | Validate and save the app address |
| `TK_LIST_SUBSCRIPTIONS` / `TK_ADD_SUBSCRIPTION` / `TK_REMOVE_SUBSCRIPTION` | Subscription list |
| `TK_RUN_START` / `TK_RUN_APPROVE` / `TK_RUN_CONTINUE` / `TK_RUN_STOP` / `TK_RUN_CLEAR` | Steer a run |
| `TK_RUN_NAMES` / `TK_RUN_ASK` | Preview, then send, the button names |
| `TK_OPEN_SIDE_PANEL` | Open the side panel |
| `TK_DETECTIONS` | A page reports how many traps it has, for the badge |

The state of a run is in `chrome.storage.session` under `run`, so it is gone when the browser closes. The last 30 results are in `chrome.storage.local` under `history`.

## Permissions

| Permission | Why |
| ---------- | --- |
| `storage` | Store the session token, app address and run history |
| `sidePanel` | Steer a run beside the page |
| `activeTab` | Read the page the popup is opened on: its URL/title, and its text when you press **Check this page** |
| `scripting` | Run the detector on that page and on sites you allow, and click for you during a run |
| `optional_host_permissions` | Nothing at install. The browser asks for one site when you turn on **Always check**, or for the length of a run |

Calls to the TrapKiller API rely on the server's CORS rules, not on site access. Updating from 1.0 gives back the all-sites access that version required.

The extension does **not** request `tabs`, `cookies`, `history`, `webRequest`, or access to your passwords. It cannot read other extensions' storage or the app's HttpOnly cookie.

## Security model

- **No password storage.** Pairing exchanges a one-time code for a signed JWT. Email/password sign-in sends the password once and discards it.
- **Token isolation.** `chrome.storage.local.setAccessLevel("TRUSTED_CONTEXTS")` keeps the JWT out of content scripts; only extension pages and the service worker can read it.
- **Short-lived, revocable token.** The JWT is HS256-signed, valid for 7 days, and carries a `ver` claim. **Sign out everywhere** in the app bumps `token_version` and revokes every token, including the extension's.
- **Single-use pairing codes.** Codes are 8 characters from an unambiguous alphabet, expire after 5 minutes, and only a SHA-256 hash is stored. Redemption is a conditional update, so the first use wins.
- **Local by default.** Pages are read, judged and clicked on the device. What you type in a field is never read.
- **Human approval.** See “How a run works”. Pages cannot approve for you: the panel is an extension page, and web pages cannot send it messages.
- **Least privilege in the app.** The server uses the service role for custom auth, so every API query filters by the authenticated user id. One account cannot read another's sessions, events, proofs or subscriptions.
- **Minimal account data.** Added account URLs are saved without query strings or fragments, so session ids and tracking parameters from a billing page do not land in the database.

## Known limitations

- Chrome/Edge only. Firefox supports MV3 differently (event pages, `browser.*`), so it is not wired up.
- Detection and planning go by words, in English. Sites in other languages end in “Your turn”.
- Clicks are made by script, so a site that only accepts real mouse clicks will not react. The run then hands over to you.
- Cancel flows inside a frame from another site are not read.
- A run is one tab at a time.
- If the app is on `https://`, the extension must also be served from a secure context; mixed content is blocked by the browser, not by TrapKiller.
- The subscription list and “Ask TrapKiller’s AI” need the app running. Checking and cancelling do not.

## File map

```
manifest.json
background/service-worker.js   messages, session token, badge
lib/agent.js                   the run: read, decide, ask, click
lib/planner.js                 which button is next, and whether to ask first
lib/redact.js                  hides personal details in button names
lib/api.js                     API client and stored session
lib/sites.js                   which sites may be read
content/page.js                reads and clicks buttons during a run
content/detector.js            phrase rules and structural checks
content/highlighter.js         marks and card on the page
content/content.css            zero-size shadow host
ui/                            theme, font, thread, shared helpers
popup/                         one look at this page
sidepanel/                     cancel, accounts, settings
icons/                         toolbar icons (16/32/48/128)
```
