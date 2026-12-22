# Menu pages: design reference

Detection, Cancellation, Audit, Patterns, Security and Pricing. They are the landing page's
system (`landing-page.md`), so read that first for tokens, type and motion.

## Rules

- **Two voices.** Every headline is a claim in white and an explanation in grey.
- **Rose is a trap. Amber is TrapKiller, your yes, or the way out.** Neither is decoration.
- **Paper** (`--paper`) is somebody else's page, or a record of one. Dark panels are ours.
- **The thread** joins the sections (`Trail`) and is pulled tight at the end (`Close`).
- **One thing to do in each hero**, and it shows the product working instead of describing it.
- **No small capitals, monospace labels, section numbers or text below 14px** in the page body.
- **No figure without a source in the code.** If a number changes there, change it here.

## Pages

| Page | Hero | Runs real code |
| :-- | :-- | :-- |
| Detection | An offer with a thread from each marked phrase to its name | `extension/content/detector.js` |
| Cancellation | A knot that loosens as you get through three screens | `extension/lib/planner.js` sorts button labels |
| Audit | A receipt to read line by line | Event wording from `src/server/agent` |
| Patterns | A wall of thirteen lines; each opens its entry (`/patterns#nagging`) | |
| Security | Things thrown at four limits | |
| Pricing | A Day Pass showing when it would end | The detector checks the pricing page itself |

## Where the numbers come from

| Claim | Source |
| :-- | :-- |
| 85% sure | `NEURAL_THRESHOLD`, `src/server/detection/neural.ts` |
| 25 steps | `MAX_ACTIONS`, `src/types/agent.ts` |
| 10 minutes to answer | `APPROVAL_TTL_MS`, `src/types/agent.ts` |
| Two-minute link | `createSignedUrl(…, 120)`, `src/app/api/agent/[id]/proof/route.ts` |
| Seven days | `src/app/api/cron/proofs/route.ts` |

## Files

`src/components/site/Page.tsx` is the frame and `page.module.css` holds the few shared pieces.
Each page keeps its own parts and stylesheet in its folder. Headings, buttons, sections and the
closing line come from `src/components/home/`.
