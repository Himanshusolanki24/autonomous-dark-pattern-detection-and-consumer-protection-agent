# TrapKiller — Autonomous Dark Pattern Protection Agent

[![CI](https://github.com/Himanshusolanki24/autonomous-dark-pattern-detection-and-consumer-protection-agent/actions/workflows/ci.yml/badge.svg)](https://github.com/Himanshusolanki24/autonomous-dark-pattern-detection-and-consumer-protection-agent/actions/workflows/ci.yml)

**TrapKiller** is an AI consumer-protection agent built with Next.js 16 and LangGraph. It scans subscription and checkout pages for deceptive UX ("dark patterns"), navigates multi-step cancellation flows around retention traps, **pauses for your explicit approval before the final irreversible click**, and archives a screenshot as proof.

Everything runs as a single Next.js app (UI, REST API, and agent engine) and works out of the box with no external services using an in-memory development store.

---

## Core Capabilities

- **Dual-Engine Dark Pattern Detection:** Combines deterministic phrase rules with an in-process **MiniLM ONNX neural classifier** (`94.0%` held-out accuracy across 2,313 labelled texts from `ec-darkpattern`) covering **13 pattern classes** (Confirmshaming, Roach Motel, Forced Continuity, False Urgency, Drip Pricing, Obstruction, and more). Every finding quotes exact text from the page as evidence.
- **6-Stage LangGraph Pipeline:** Runs deterministically through `Perceive → Detect → Plan → Act → Human Approval → Verify`, recording full event logs and calculating a `0–100` Trap Score.
- **Human-in-the-Loop Safety Gate:** The agent pauses execution when it reaches a final confirmation action and waits for explicit user **Approve** or **Reject** input.
- **Chrome / Edge Extension (MV3):** Highlights dark patterns and cancels subscriptions inside the user's own browser (`extension/`), with an approval before the last click. Nothing about the page is sent to the server unless the user asks for help, and then only button names.
- **Built-In Test Target:** Includes the **StreamVault** practice site at `/demo-target/account` with planted dark patterns so you can test full cancellation flows safely.

---

## Quick Start

**Prerequisites:** Node.js `22.x` (`20.9+` minimum).

```bash
npm install
npx playwright install chromium   # one-time browser install for local agent runs
npm run dev                        # http://localhost:3000
```

### Try It Immediately

1. Open `http://localhost:3000/sign-in?new` and create an account. Without Supabase keys it is kept on your machine in `.trapkiller/`.
2. Check `http://localhost:3000/demo-target/account`, a practice page with planted traps, or send the agent to cancel it.
3. Watch the live event stream pause at the confirmation step, then click **Approve** to complete the run and inspect the saved proof screenshot.

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **App & UI** | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, Framer Motion, Radix UI, Zustand |
| **Agent & Browser** | LangGraph JS, Playwright (headless Chromium), optional TinyFish Cloud Browser (CDP) |
| **AI Detection** | In-process MiniLM transformer (`@huggingface/transformers` / ONNX) + phrase rules + optional OpenAI-compatible LLM |
| **Persistence & Graph** | In-memory dev store or Supabase Postgres (`scrypt` + HS256 JWT), optional Neo4j AuraDB path memory |
| **Extension & Tests** | Chrome/Edge Manifest V3 (plain JS), Vitest (`27` suites, `212` tests) |

---

## Browser Extension (Chrome & Edge)

1. Open `chrome://extensions` (or `edge://extensions`) and enable **Developer mode**.
2. Click **Load unpacked** and select the `extension/` folder.
3. In the TrapKiller web app, open **Connections** and click **Create connection code**.
4. Paste the single-use 8-character code (valid 5 minutes) into the extension under **Accounts and settings** and click **Connect**. Checking and cancelling also work without an account.

To build a store-ready zip pointing at a deployed server:

```bash
npm run extension:package -- --app-url https://your-app.example.com
```

---

## Useful Scripts

| Command | Purpose |
| :--- | :--- |
| `npm run dev` | Start development server on `http://localhost:3000` |
| `npm run build` / `npm start` | Build and run production server |
| `npm test` | Run Vitest suite (`27` suites, `212` tests) |
| `npm run typecheck` / `npm run lint` | Run TypeScript compiler and ESLint |
| `npm run smoke` | Run scripted smoke check against the practice site (server must be running) |
| `npm run neural:train` | Retrain the MiniLM classification head (`src/server/detection/neural-head.json`) |
| `npm run graph:seed` | Seed Neo4j constraints, taxonomy, and indicator phrases |
| `npm run tinyfish:smoke` | Verify TinyFish Search, Fetch, Browser, and Web Agent APIs live |
| `npm run extension:package` | Package `extension/` into a production `.zip` |

---

## Environment Variables

Copy `.env.example` to `.env.local`. **All variables are optional in local development.**

| Group | Variables | Purpose |
| :--- | :--- | :--- |
| **App & Auth** | `NEXT_PUBLIC_APP_URL`, `AUTH_REQUIRED`, `AUTH_JWT_SECRET`, `AUTH_PAIRING_PEPPER` | App origin, HS256 JWT session signing (required in production) |
| **Supabase** | `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_DEV_MODE` | Persistent Postgres storage (service role required when URL is set) and SSRF toggle (`false` enables strict private-IP blocking) |
| **TinyFish Cloud** | `TINYFISH_API_KEY`, `TINYFISH_TARGET_URL` | Optional cloud browser (CDP), JS page Fetch, Search, and SSE Web Agent; falls back to local Chromium when unset |
| **Neo4j Graph** | `NEO4J_URI`, `NEO4J_USERNAME`, `NEO4J_PASSWORD`, `NEO4J_DATABASE` | Optional knowledge graph storing site trap scores, verified cancel paths, and reinforcement feedback |
| **LLM & Worker** | `LLM_API_KEY`, `LLM_BASE_URL`, `LLM_MODEL`, `AGENT_API_URL`, `AGENT_API_SECRET`, `PROOFS_DIR`, `CORS_ORIGIN` | Optional OpenAI-compatible classifier/planner fallback, remote Playwright worker URL, and proof screenshot directory |

---

## Security & Safety Guarantees

- **Mandatory Human Approval:** Irreversible confirmation clicks never execute automatically; rejecting aborts cleanly.
- **4 Bounded Actions:** The agent can only perform `click`, `type`, `scroll`, and `wait`. Page text is treated strictly as data, preventing prompt injection.
- **Emergency Stop:** Every pipeline node checks the session abort flag before acting.
- **SSRF & Ownership Isolation:** Private/loopback IPs are blocked in production (`SUPABASE_DEV_MODE=false` or Vercel), and every database query is scoped to the authenticated user ID.
- **Passkeys:** Sign-in with face, fingerprint or device PIN (WebAuthn). The server stores a public key, never a secret; one hashed, single-use recovery code covers lost devices.
- **Credential & CSRF Hardening:** Passwords are optional and use per-user 16-byte salted `scrypt` hashes with constant-time checks; cookie writes enforce double-submit `tk_csrf` + same-origin checks.

---

## Deployment Notes

Because active agent sessions hold browser state across steps while waiting for human approval, pair serverless frontends (like Vercel) with a long-running Node worker (`AGENT_API_URL` / `AGENT_API_SECRET`) or deploy the app to a persistent container/VM. See [`docs/setup/deployment.md`](docs/setup/deployment.md) for details.
