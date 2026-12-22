# Landing page design plan

Scope: `/`. The six pages in the menu follow the same system: see `inner-pages.md`.

## What the two references do

| | Linear | Stripe |
| :-- | :-- | :-- |
| Canvas | Near-black, almost no colour | White, with one large colour artwork |
| Hero | Short headline, then the real product | Long headline over a flowing ribbon |
| Type | One sans at medium weight, tight tracking | One sans at regular weight, tight tracking |
| Headings | Claim in white, explanation in grey | Claim in navy, explanation in slate |
| Grids | Joined cells with hairlines, faded product fragments | Large tiles, each with its own illustration |
| Assets | Interface drawn in code | Rendered gradients, line art, product mock-ups |

## Direction chosen

Linear's structure, with one Stripe-scale piece of artwork.

- A white Stripe-style page would break from the dark app and the dark inner pages one click later.
- Linear alone is close to what the site already had, and it gives visitors nothing to remember.
- Neither company's artwork, typeface or copy is reused. What carries over is the method.

## The idea: a thread

A subscription is easy to enter and knotted on the way out. The hero draws that as a bundle of
strands that tangles, then leaves as one line and lands on the approval card. Pressing **Approve**
pulls the knot straight. The maze in the cancellation section and the line above the last heading
are the same thread.

## Tokens

| Token | Value | Meaning |
| :-- | :-- | :-- |
| Night | `#08090a` | Canvas, shared with the rest of the site |
| Panel | `#0e0f11` | TrapKiller's own interface |
| Paper | `#f3f5f9` | The page being inspected, or a record of it |
| Rose | `#ff4f6e` | A trap |
| Ember | `#ff8c42` | Only between rose and amber, in the thread |
| Amber | `#ffd54a` | TrapKiller, and the way out |

Type: Schibsted Grotesk, self-hosted (OFL). Drawn for a news publisher, which suits a product about
evidence. Headlines at weight 460, labels at 560, body at 400. Nothing in the page body is below 14px.

## Sections

1. Hero with a working approval gate, using the wording of the StreamVault practice site
2. Text checker: runs the extension's rules on pasted text in the visitor's browser, or hands a link to `/scanner`
3. Film: 27 silent seconds on the practice site (source in `video/landing/`)
4. Three public facts, each linked to its source
5. Checkout with and without TrapKiller; every marked phrase matches a rule in the extension
6. Maze, allowed actions, receipt, and what stays on the device
7. The thirteen patterns as an index, read from the pattern library's data
8. Pricing
9. Questions
10. Close

## Motion

All of it is the thread, or a tool leaving a mark.

- Hero: the thread draws in, leans away from the pointer, and carries a pulse of light when approved
- Page: the thread continues down the margins and draws with the scroll (`Trail`)
- Scroll-linked (`Scrub` sets `--p`, the stylesheet does the rest): word-by-word headings, film tilt-up,
  odometer figures, pinned exploded view, findings drawer, grid assembly, pattern scatter and gather,
  pricing fan-out, letter drop
- Maze: the route solves itself; wrong turns light up and die
- Blocked words are struck out in turn, the receipt prints, marks sweep like a highlighter
- Close: the thread arrives, twangs, and can be plucked (`Taut`)

Nothing hides content from people without scripts. With reduced motion everything is shown finished, and
the film waits for its play button. The canvas and film pause off screen.

## Footer

Shared by every marketing page (`src/components/site/SiteFooter`). After a dark page, a bright rounded panel
in the exit's own amber, with no divider lines. The name fills it; letters thicken near the pointer.

## Files

`src/components/home/`: `HomePage`, `HeroStage`, `Thread`, `ScanStage`, `Maze`, `Film`, `TextCheck`, `Trail`, `Taut`, `Once`, `Scrub`, `Heading`, `Close`, `Layers`, `Roll`, `PatternIndex`, `font`,
`home.module.css`. `SiteShell` gained an optional `className` so this page can set its own typeface.
