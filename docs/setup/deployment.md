# Deployment

The backend is a Next.js (App Router) server that runs the agent worker in-process
and keeps its data in an in-memory store. There is no sign-in.

## Environments

| Env | URL base | Notes |
| --- | -------- | ----- |
| Local | `http://localhost:3000` | `npm run dev` |
| Production | your Vercel project | `npm run build && npm start` |

`NEXT_PUBLIC_APP_URL` must be set so internal fetches (e.g. the status page
health check) resolve correctly.

## Environment variables

See `.env.example`. Required:

- `NEXT_PUBLIC_APP_URL`

Optional:

- `LLM_API_KEY`, `LLM_BASE_URL`, `LLM_MODEL` — optional LLM refinement of
  detection/planning. The agent runs fully deterministically without these.
- `REDIS_URL` — reserved for BullMQ-backed queueing when scaling horizontally
  (not used by the in-process MVP queue).
- `AGENT_MAX_ACTIONS` — action budget (default 25).
- `PROOFS_DIR` — where proof screenshots are written (default `.proofs`).

## Running the worker

The Playwright chromium browser is bundled as a server-side dependency
(`serverExternalPackages: ["playwright"]`). Before first run on a fresh host:

```bash
npx playwright install chromium
```

## Queueing model (MVP)

`lib/queue/runner.ts` is an in-process queue with a concurrency limit of 2.
Suitable for a single-instance deployment. For horizontal scaling:

1. Replace `enqueueStart` / `enqueueResume` in `lib/agent/runner.ts` with a
   BullMQ producer (`REDIS_URL`).
2. Run a separate worker process that consumes jobs and calls
   `runToCompletion`.

The agent graph state persists to `agent_sessions.state` (jsonb), so a run is
always resumable from any instance.

## Production checklist

- [ ] `NEXT_PUBLIC_APP_URL` is the final address (passkeys are tied to it)
- [ ] Migrations applied (`supabase/migrations/`) and `types/database.ts` in sync
- [ ] `npx playwright install chromium` run on the deploy target
- [ ] Rate-limit buckets are in-memory (per instance) — fine for MVP
- [x] Proof retention job scheduled — `/api/cron/proofs` runs daily from `vercel.json`; set `CRON_SECRET` so only Vercel can invoke it
- [ ] `npm run lint && npm run typecheck && npm run test && npm run build` green