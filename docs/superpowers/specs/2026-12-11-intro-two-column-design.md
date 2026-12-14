# Intro on one spine: two columns, dot clips, the badge in the identity cell

Date: 2026-12-11. Status: design agreed with Shashwat in the visual companion (mockups in `2026-12-11-intro-two-column/`: `mockup.html` desktop, `phone.html` phones). Builds on the homepage grid (`2026-12-10-homepage-grid-design.md`, shipped on branch `homepage-grid`), and replaces that spec's "Desktop" first screen and the phone first screen where they differ. Sections below the first screen, the footer's content and the dock are unchanged except where this doc says so.

## Why

Shashwat's words: the intro "looks very misorganized", "not very polished and organized"; the timeline itself is fine, "everything around it" is not. He wants the first screen to read as one composed frame (everything a visitor sees in the first viewport, the black strip included, on one grid), more character and life, and still "very clean". On very wide screens nothing should stretch to the viewport.

The diagnosis he agreed with: every section below the fold already splits at one vertical line (L1, 30.3%): a label cell on the left, content on the right. The first screen was the only part breaking that rule, with vertical lines at four places (L1, L2, L3, L4), empty spacer cells, and a contact cell crowded with two buttons and the badge. On short laptops the screen also grew past the fold and pushed the strip down.

## Goals

- The first screen follows the same one-spine system as the sections below it, top to bottom.
- Everything in the first screen fits in `max(100dvh, 640px)`: the strip is the grid's last row and is always in the first view. Nothing grows.
- A max width for the whole site on big screens.
- More character, quietly: small dot clips in the stat cells; the lanyard badge in the identity cell.
- Year glyphs in the timeline readable.

## Non-goals

- No new timeline. The dot-matrix timeline stays as it is (same data, rows, glyphs, spotlights, tooltips, boot), except the year-glyph contrast and the pitch rule below.
- No change to the sections below the first screen, the dock's behaviour, or Vice Hunt.
- No new illustration asset. (The standing mascot figure was tried and dropped in favour of the badge.)

## Anti-goals

- Motion that competes with the wordmark or moves data the visitor is reading (the numbers never move).
- Lines through text, empty cells, or a line placed anywhere other than the agreed edges.
- Wrapped stat labels.

## Approaches considered

1. **Masthead** (A): wordmark across the top, then identity | lede | index, stats, timeline, strip. Strongest brand moment; one break in the system.
2. **Two columns, top to bottom** (picked): the left column is about him, the right column is the work, exactly like every section below. Most orderly.
3. **Today's grid cleaned up** (C): smallest change, keeps today's four vertical lines.

Also tried for the timeline and rejected by Shashwat: a "named lanes" redesign. He chose to keep today's timeline. Tried for the illustration: his mascot standing on the line (colour, grayscale, halftone dots) with a contact shadow and a hop; replaced by the badge at his request.

Shashwat picked 2.

## Desktop (1024px and up)

### Grid

- Columns: `30.3%` (the spine, L1, the same L1 as `HomeSection`) then three equal content columns (`repeat(3, minmax(0, 1fr))`, about 23.2% each).
- Rows, as fractions of `--hero-h: max(100dvh, 640px)`: `30%` (wordmark), `20%` (lede and index), `max(14%, 120px)` (stats: at 640px tall, 14% is 90px, less than a numeral, its label and the clip need), `1fr` (timeline), `10.5%` (strip, see The strip). The first screen is exactly `--hero-h` tall; it never grows. At 1024x640 this leaves the timeline row about 133px, which holds ROWS dots at a 13px pitch (the width allows 12): the timeline always fits.
- Alignment edges: the left margin (`--pad`), the spine plus `--pad`, the right margin. Every block starts or ends on one of them.
- Lines (cell borders in `--line`, as today): the spine, a hairline under each content row, a hairline under the identity cell, and the stat separators. No other vertical lines in the first screen (L2, L3 and L4 leave the hero, with the `data-rule` cells and the L3 background on `.matrix`). Group with space, not lines.

### Cells

| Cell | Grid area | Contents |
|---|---|---|
| identity | rows 1 to 2, column 1 | photo, name (h1), `ROLE`, `IstClock`, "Open to work" at the top; the two buttons (`GetInTouch`: mail and copy) at the bottom, stacked; the badge hanging in it from 1280px |
| wordmark | row 1, columns 2 to 4 | "offcod8." and "/ creatives" on one baseline at the cell's bottom, the wordmark from the spine plus `--pad`, the tag ending on the right margin (space-between) |
| lede | row 2, columns 2 to 3 | `LEDE` |
| index | row 2, column 4 | `HeroIndex`, unchanged |
| key | rows 3 to 4, column 1 | the matrix key, bottom-aligned to the timeline's bottom, with a first line "{startYear} to now, a dot a month" from the timeline data |
| stats | row 3, one cell per column 2, 3, 4 | one stat each, right-aligned to the cell's right edge, numeral then label, at the cell's bottom; a hairline between the three (the right border of the first two) |
| timeline | row 4, columns 2 to 4 | `Matrix`, unchanged |
| strip | row 5, all columns | `Strip`, restyled as the LED board (below); its behaviour unchanged |

No contact cell, no gap cells, no `data-rule` cells, no hologram (on any screen: the phone uses the two buttons too; see Builder check answer 4). At 1024 to 1279px the identity cell simply has no badge.

### Stat labels

One word, one line, on every screen: `1M+ users`, `12+ shipped`, `5+ years`. They come from `heroStats` in `lib/stats.ts` (the source of truth); change them there and in `lib/stats.test.ts`. The longer wording ("users reached", "products shipped", "yrs building web apps") stays in `data/agent-memory.md`, where it explains rather than labels. The spotlight evidence lines under the stats stay as they are.

### Timeline

- The dot pitch becomes `min(width / months, height that fits ROWS in the timeline row)`, so the timeline fits its row instead of growing the screen. This reverses the 2026-12-10 rule "pitch = width / months, the first screen grows"; Shashwat's new requirement (the strip always in the first view) wins. On wide, short screens the matrix is narrower than its cell and starts at the spine plus `--pad` (left-aligned), bottom on the strip.
- Year glyphs, light: `--dot-year` from `hsl(35 12% 82%)` to `hsl(35 10% 68%)` (about 2.3:1 on the paper; "Medium", picked by Shashwat), radius `R_GLYPH` from 2.06 to 2.3 units. `--dot-year-strong` (the "years" spotlight) moves one step darker, about `hsl(35 9% 56%)`. Dark mode: the builder picks the pair that gives the same contrast against the dark paper (about 2.3:1 and 3.3:1), keeping ship dots and "now" clearly above them.

### The strip: an LED board (picked by Shashwat from five variants)

Mockup: `2026-12-11-intro-two-column/strip.html`, variant 2 (the other four, a tape measure, big type, a split-flap board and a spearmint band, were shown and not picked).

- **Copy**, shorter: `STRIP_PHRASES` in `lib/homepage/content.ts` becomes "Open to work", "Design engineer for AI and Web3 teams", "contact@shashwa7.in". "Bengaluru, working worldwide" goes (the role line already says Bengaluru). Shown uppercase through CSS (`text-transform`), so the source stays sentence case for screen readers. Update the old spec's copy line and `content.test.ts`.
- **Look**: the strip stays dark in both themes, a near-black face with an unlit dot grid behind the letters (about a 7px pitch, unlit dots one step above the face; a static CSS `radial-gradient`, no image). The words are Doto 900, about 48% of the strip's height (about 46px at 1440x900), letter-spacing about 0.02em. "Open to work" is lit in spearmint (`--signal` dark value, `#22c7ad`, in both themes, since the strip is always dark); the other phrases in warm white. A soft static `text-shadow` glow (no animated filter). Between phrases a small separator drawn in dots (a 5 x 5 dot star as inline SVG, or a Doto glyph), in a dim tone; not a `✦` character, which Doto lacks.
- **Size**: the strip row grows from 7.7% to 10.5% of `--hero-h` (the rows in Grid above). Phones: about `calc(56px * k)` tall with the letters scaled to match.
- **Unchanged behaviour**: it drifts left at constant speed (`linear`, `--duration-strip` scaled by its repeats), pauses on hover and on its button at the left end (`tickerControl`, WCAG 2.2.2), stands still under reduced motion and without JavaScript (the pause button hidden then), bleeds past the 1600px sheet. Never named `Marquee` (verify C13).

### Dot clips (stats)

A 7 x 7 dot drawing (8 units a cell, lit dots r 2.4, unlit r 1.1 in the unlit-dot colour) in each stat cell's free top-left corner, 56px on desktop:

- `users`: reach spreading out from one spearmint centre dot, ring by ring, thinner toward the edge (a fixed seeded pattern).
- `shipped`: twelve dots landing in order on a 4 x 3 arrangement, the twelfth in spearmint.
- `years`: a staircase, one column a year from the first year to now (as many columns as the timeline has years), each taller than the last, its top step in spearmint.

Motion (the animate skill's gate: first-view delight, seen once a visit):

- Each clip plays once when the first screen loads, a beat after the previous one (about 300ms, then 260ms apart): each lit dot `opacity 0 to 1` and `scale(0.6) to 1`, 240ms, `--ease-out`, delayed in its drawing order. Then they hold still.
- Each clip's spearmint dot keeps a slow pulse (opacity, 2.4s, ease-in-out), like "now" on the timeline. Pause it when the first screen is off screen or the tab is hidden.
- Hover a stat (hover devices only) replays its clip. On phones a tap on the stat replays it.
- Reduced motion and no JavaScript: drawn in the final state, no pulse.
- Dot layouts and delays are pure, tested functions in `lib/homepage/` (deterministic; derived from the data where they show data, as the years staircase does). The SVG is server-rendered; the motion is CSS. New durations and delays are tokens in `lib/motionVariants.ts` mirrored in `app/globals.css`.

This adds a sanctioned entrance beside the matrix boot. Record it in CLAUDE.md's motion bullet (the clips are not count-ups: the numbers never move).

### The badge in the identity cell (from 1280px)

The starter pack badge moves from the contact cell to the identity cell: hung from the page's top edge, on the cell's right side against the spine (its right edge `inset` inside L1), beside the name block, never over the name block or the buttons (measure the name block and the buttons as the `clear` edge, as `BadgeCell.clear` does today with `[data-badge-clear]`). Card size and rest position keep `CELL_FIT`'s rules (min(118px, 60% of the cell) wide, never below `minWidth`). Everything else about the badge (physics, breeze, calm, toggle, bubbles, sounds, layers, `VARIANT_QUERY`) is unchanged. `cellAt` and the hero interactions are updated for the new cells.

### Max width

- The whole site sits on a sheet capped at `1600px` (`--sheet-max`, one token), centred. Above 1600px the paper continues beyond it and the sheet has a `--line` hairline down each side.
- Inside the cap: the first screen, every homepage section, every secondary route's frame, and the footer. Secondary routes already use the reading measure, so the cap only shows above 1600px.
- Bleeds past the cap: the black strip (edge to edge) and nothing else. The dock stays centred on the viewport.
- The wordmark, the grid fractions and the matrix pitch are computed from the sheet's width, not the viewport's (container units or the hero's own box; `100vw` is wrong inside the cap).

### Footer and sections

Sections already use L1. The footer's columns (`30.3% 17.7% 26.5% 25.5%`, held equal to `HERO.cols` by `lib/homepage/grid.test.ts`) move to the spine plus three equal columns, so its lines continue the first screen's. Builder's call, marked: if a footer column's content does not fit a third at 1024px, keep the footer as it is and loosen the test.

## Phones (below 1024px)

One column, the desktop's two columns in reading order (mockup `phone.html`):

1. Identity: photo, name, `ROLE`, clock and "Open to work".
2. The two buttons, side by side, full width between the margins, directly under the identity with **no divider between them** (one group).
3. Hairline. Wordmark and "/ creatives" on one baseline, fitted between the margins.
4. Hairline. `LEDE`.
5. Hairline. The index as a 2 x 2 of cells, each at least 52px tall, hairlines between (fixes today's 19 to 25px rows).
6. Hairline. The three stats side by side, hairlines between, each with its clip on top (40px) and a one-line label, numeral right-aligned.
7. Hairline. The key, then the timeline in its sideways scroller (as today: opens at "now", fade masks, tap tooltips), with the new year contrast.
8. The strip.

No badge (unchanged). The phone "Get in touch" hologram link (Task 15) is replaced by the two buttons; the hologram and its baked foil are deleted (Builder check answer 4). The dock-away region on phones (`min(85% of the hero, 85svh)`) stays. The phone scale `k`, `--m`, `--kpx` and the `--phone-*` tokens stay.

## Constraints (carried)

The repo rules in CLAUDE.md bind: no em-dashes, no `text-[Npx]` or `tracking-[Nem]`, motion tokens only, Phosphor from `/ssr`, CTAs on `components/ui/button.tsx` with no height override, `.dock-wrap` untouched, `--pad` declared once, homepage first-load JS must not grow past the 274185 baseline (it is 272037 at `3427a04`), `scripts/verify-simplification.sh` passes, no browser automation (Shashwat checks visuals; `scripts/overflow-audit.js` is his tool at the six sizes).

## Left to the builder

- Exact dark-mode year colours (contrast targets above).
- How the clip replay restarts on hover (class toggle in the existing `HeroInteractions` island is the expected place; no new island).
- Whether the key's first line wraps at 1024px (allowed: it sits in the left column).
- Verify-check updates for the removed contact cell, `data-rule` cells and hologram, and CLAUDE.md, the design-system doc and the homepage-grid spec brought in line.

## Builder check answers (controller's calls, Shashwat did not decide these)

A fresh reader of this doc raised six questions; settled as follows.

1. **Badge width at 1280px.** The identity cell is about 388px at 1280 (356px inside the padding). The name block ("Shashwat Tripathi" at 18px, `ROLE`, the clock line) is about 180px, so 180 + 16 gap + 118 card + 16 inset fits. The existing `CELL_FIT` / `layout` rules stand. If `clear` ever leaves less than `minWidth`, the badge is not shown (new rule, with a test); it never overlaps text.
2. **What the badge keeps clear of.** Both the name block and the buttons carry `data-badge-clear`; `clear` is the larger of their right edges. Both sit on the cell's left, the badge on its right, so horizontal clearance holds while it swings. The rest position ("bottom 36px above the baseline") is measured from the identity cell's bottom, as today from the contact cell's.
3. **The 1600px sheet.** A wrapper in `app/layout.tsx` inside the `#top` wrapper, around the page and the footer (`max-width: var(--sheet-max)`, `margin-inline: auto`, a `--line` border on each side only above 1600px). `.dock-wrap` stays outside it and untouched. `--pad` stays one declaration: `min(1.25vw, 20px)` (20px is 1.25% of 1600), so padding never drifts past the cap. Layers measured from the hero's own box (the badge, the dock-away sentinel, the matrix pitch) already follow the sheet. The strip bleeds past the sheet with a pseudo-element or `box-shadow` plus `clip-path`, never `100vw`.
4. **Hologram.** After the change, delete `Hologram.tsx`, `public/home/holo-soft.webp`, `lib/holoSoft.ts`, its script and tests, the CLAUDE.md hologram lines and any verify check that names it, if a grep finds no other user. Add a verify check that it stays gone.
5. **Footer columns.** Optional, as written: try the spine plus three equal columns; if the Elsewhere column's handles do not fit about 235px at 1024px, keep today's footer columns. Either way `grid.test.ts` changes: today it holds the footer's columns equal to `HERO.cols`, and `HERO.cols` changes to the spine plus thirds. If the footer keeps its columns, the test pins the footer's own fractions instead.
6. **Years staircase.** At most 7 columns (the clip is 7 dots wide): the last 7 years if the timeline ever spans more.

## Audit (controller, before planning)

Read against the code on `homepage-grid` at `3427a04`. Contradictions in the first draft are fixed above (strip "unchanged" vs restyled, the strip row 7.7% vs 10.5%, the hologram kept vs deleted, the footer test). These are risks the plan must cover, each with a test or an audit step:

1. **Stats row height at 640px tall.** Fixed above with `max(14%, 120px)`; the plan checks the stats cell's content (clip, numeral, label, and the spotlight evidence line that replaces the label) at 1024x640, 1280x640 and 1440x640.
2. **Spotlight evidence in a narrow stat cell.** `Stats.tsx` shows each stat's evidence (for example "9 dated here, 3 at ShopOS in 2026") in place of its label while the hero is spotlit. A right-aligned stat now has about 200px at 1024px; the evidence must wrap inside its cell (right-aligned, at most two lines) and never run under the next stat's separator. Test the longest evidence string at 1024.
3. **The 1M+ leader.** The matrix draws a leader from the 1M+ stat to its evidence dot (`matrix-leader`, in the matrix's container). With the stat now right-aligned in its own cell above the matrix, the leader's start point moves; recompute it from the stat's new box, and keep it out of the other stats' cells.
4. **The matrix key's position.** Matrix draws its key in its own container (to share the pitch) and places it over the key cell. The key cell now spans rows 3 and 4 of the left column; keep the key bottom-aligned with the timeline's bottom and inside the left column at every desktop size.
5. **Wordmark sizing in one cell.** `Wordmark.tsx` fits the wordmark and the tag into two cells today (`fitInk`, `fitTag`). In one cell the rule becomes: the wordmark's ink, a gap of at least `--s-4`, and the tag fill the content column between the spine plus `--pad` and the right margin; the tag is about 0.21 of the wordmark's size (the mockup's ratio), weight 300 at 28px or more, else 400. The size is also capped by the row's height (on a wide, short screen the width fit alone would overflow the 30% row). Update `fitInk` / `fitTag` and their tests.
6. **Copy refused on a phone.** On phones the two buttons share one row (about 165px each at 390, 134px at 320). The copy button's label is "Copy email" there, but `CopyEmailButton` turns its label into the address when the clipboard refuses, which does not fit half a row. On phones, a refused copy must not overflow: show the address on its own line under the buttons (selectable), or let the pair stack. Keep Review Focus 1 from the homepage-grid plan (no tick, the "Couldn't copy" announcement).
7. **Stat labels feed only the hero.** `heroStats` is read only by `Hero.tsx` and `Stats.tsx` (checked); the OG card and the markdown route read `stats`, so shortening `heroStats` labels changes nothing else. Keep it that way.
8. **The pulses' cost.** The clips' spearmint pulses and the timeline's "now" pulse animate forever. Run them only while the first screen is on screen and the tab visible, through one attribute set by the existing hero island (no second observer), with `animation-play-state`.
9. **Sheet borders and the strip.** Above 1600px the sheet's side hairlines meet the strip; the strip's bleed paints over them (no hairline through the black).
10. **Dark mode for the clips.** Lit clip dots use the foreground token, the unlit dots `--dot-off`, the spearmint dot `--signal`; never literal ink.
11. **Overflow audit, vertical.** Extend `scripts/overflow-audit.js` (or its instructions) with desktop short screens, 1024x640, 1280x690, 1440x640 and 1470x830, and a check that the hero's `scrollHeight` equals its `clientHeight` (nothing grows, nothing is clipped).
12. **Leftovers to remove with the old cells.** `--phone-index-row` (the index becomes a 2 x 2 of 52px cells), the `data-rule` CSS, the L3 background on `.matrix`, the contact cell's `--ring` pin, the `HERO.base` and `HERO.strip` fractions and `cellAt`'s merges; plus CLAUDE.md's "Homepage first screen", badge and hologram bullets.

## Amendments (Shashwat, 2026-12-12)

Where the text above disagrees with a line here, this section wins. Each override is recorded in CLAUDE.md ("Homepage first screen" and "Starter pack badge") and held by the test named.

1. **Strip row.** 0.0525 of the hero's height (was 10.5%), ending on the sheet's edges with no bleed past the 1600px sheet, and no pause icon: the whole strip is an invisible button (`.strip-toggle`). `lib/homepage/grid.test.ts`, `components/home/Strip.tsx`.
2. **Key title.** The key's first line is a Doto "{year} to now" title (was "{startYear} to now, a dot a month"). `lib/homepage/key.test.ts`.
3. **Badge.** Off the intro for now: `Hero.tsx` no longer mounts it, so nothing hangs in the identity cell. Its code, tests and bundle check stay. CLAUDE.md, "Starter pack badge".
4. **Buttons.** The identity cell's foot holds "Get in touch" alone on top, then Copy email and three profile icon Buttons (GitHub, LinkedIn, X) on one row, at every width (was two buttons side by side on phones). `components/home/GetInTouch.tsx`, `lib/homepage/elsewhere.test.ts`.
5. **Lede.** From 1024px the lede cell is frosted spearmint glass over the backdrop, with a halftone dot screen. `lib/homepage/lede.test.ts`.
6. **Backdrop.** The kitchen photo sits behind the whole first screen from 1024px (`.home-backdrop`), masked from the bottom left and cleared behind the timeline and its key. `lib/homepage/backdrop.test.ts`.
