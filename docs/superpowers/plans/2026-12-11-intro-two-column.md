# Intro on One Spine Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild the homepage's first screen on one vertical line (L1) like the sections below it, fit everything (the strip included) in `max(100dvh, 640px)`, add dot clips to the stats, restyle the strip as an LED board, move the badge to the identity cell, cap the site at a 1600px sheet, and re-lay the phone first screen in the same order.

**Architecture:** The hero stays one server-rendered grid (`components/home/Hero.tsx`) with one client island (`HeroInteractions.tsx`); its fractions live in `lib/homepage/grid.ts` and are mirrored in the "Homepage grid" block of `app/globals.css`, with `lib/homepage/grid.test.ts` holding the two equal. Every new layout or drawing rule is a pure function in `lib/homepage/` (or `lib/starter-pack/`) with a vitest test; components only render what those return, and motion is CSS keyed on attributes.

**Tech Stack:** Next.js 16 App Router, React 19, TypeScript, Tailwind CSS 4 (configured from `tailwind.config.ts`), vitest (node only: no DOM harness).

**Spec:** `docs/superpowers/specs/2026-12-11-intro-two-column-design.md` (mockups in `docs/superpowers/specs/2026-12-11-intro-two-column/`: `mockup.html` desktop, `phone.html` phones, `strip.html` variant 2 for the strip). Read the spec's "Builder check answers" and "Audit" sections: they are binding.

## Global Constraints

- Branch `homepage-grid`. Commit per task; never push. Commit messages end with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- No em-dashes in any user-facing copy, comments included where they are copy.
- No `text-[Npx]`, no `tracking-[Nem]` (verify C01, C02). Sizes are `text-meta`, `text-ui`, `text-body`, `text-row`, `text-title`, `text-numeral`; spacing `--s-1` to `--s-6`.
- Motion values are tokens: new durations and delays go in `lib/motionVariants.ts` and are mirrored as CSS custom properties in `app/globals.css` (and asserted in `lib/homepage/tokens.test.ts`). Never a literal easing or duration in a component.
- Phosphor icons from `@phosphor-icons/react/ssr` only. CTAs on `components/ui/button.tsx`, no height override (verify C26, C27).
- `.dock-wrap` untouched (no `filter`, `opacity`, `mask`, `transform`). `--pad` declared exactly once.
- 1024px and 1280px edges in range syntax everywhere: `(width >= 1024px)` / `(width < 1024px)`, same for 1280, in CSS and `matchMedia`.
- Homepage first-load JS must not grow past **274185** bytes (`npm run build && bash scripts/home-first-load.sh`; 272037 at `3427a04`).
- `bash scripts/verify-simplification.sh` exits 0 before a task touching `app/`, `components/` or `lib/` is done. `npm run lint` stays at 0 errors (16 warnings is the baseline).
- No browser automation. Shashwat checks visuals himself; `scripts/overflow-audit.js` is his tool. Visual checks go in the handoff's "Manual checks", not in a task.
- Agent-memory rule (CLAUDE.md): a change to a fact about Shashwat updates `data/agent-memory.md` in the same commit. This plan changes no fact (the spec keeps the long stat wording there); each task's reviewer confirms that.
- The badge rules in CLAUDE.md's "Starter pack badge" bullet still bind (physics, `VARIANT_QUERY`, calm, no per-frame light variables) except where Task 4 changes where it hangs.

## Review Focus

1. **A short laptop screen (1024x640, 1280x690, 1440x640).** The first screen is exactly `--hero-h` tall: nothing grows, nothing clipped, the strip in view, the stats cell holds clip, numeral and a two-line evidence. Pinned by Task 3's CSS test (`height: var(--hero-h)`, the stats row `max(calc(var(--hero-h) * 0.14), 120px)`, no `min-height`) and Task 9's audit extension (`scrollHeight === clientHeight`).
2. **The longest spotlight evidence in a 1024px stat cell.** It must wrap right-aligned in at most two lines and never run under the next separator. Pinned by Task 3's test that every `statEvidence` string is at most `EVIDENCE_MAX_CHARS` (52) and the CSS test for `text-align: right` plus `overflow-wrap` on `.stat-evidence`.
3. **The badge with too little room.** A narrow identity cell or a widened copy button must hide the badge, never overlap the name or the buttons. Pinned by Task 4's `layout` tests (`visible: false` below `minWidth`; the card's right edge `inset` inside L1; `clear` is the larger of the name block and the buttons).
4. **A refused copy on a 320px phone.** The copy button's label turns into the address, which does not fit half a row; the pair must stack, not overflow. Pinned by Task 7's CSS test (`.hero-ctas` wraps, its children `flex: 1 1 0` with no `min-width: 0`) and the manual check.
5. **Pulses that never stop.** The clips' spearmint pulses and the timeline's "now" pulse must pause off screen and in a hidden tab, and be absent under reduced motion and without JavaScript. Pinned by Task 5's CSS tests (`[data-hero][data-idle]` sets `animation-play-state: paused`; reduced-motion and `.no-script` rules) and its island step (one `IntersectionObserver` plus `visibilitychange`).

## Session chunks

The global rule caps each session's context. Run the tasks in three chunks with a handoff (`docs/HANDOFF.md`) between them:

- **Chunk A:** Tasks 1 to 3 (copy, clip maths, the desktop skeleton).
- **Chunk B:** Tasks 4 to 6 (badge, clips on screen, strip and year contrast).
- **Chunk C:** Tasks 7 to 9 (phones and the hologram's removal, the sheet, gates and docs), then the whole-branch review.

Between Tasks 3 and 7 the phone first screen is knowingly unfinished (the contact cell and its hologram link are gone from the markup before the phone layout is rebuilt). Reviewers of Tasks 3 to 6 judge desktop only.

## Files

| File | Change | Responsibility |
|---|---|---|
| `lib/stats.ts`, `lib/stats.test.ts` | modify | one-word hero labels |
| `lib/homepage/content.ts`, `content.test.ts` | modify | strip copy |
| `lib/homepage/clips.ts`, `clips.test.ts` | create | dot clip layouts and start delays |
| `lib/motionVariants.ts` | modify | clip tokens; drop `holoDrift`, `ease.drift` |
| `lib/homepage/grid.ts`, `grid.test.ts` | modify | new `HERO`, `cellAt`, `focusAt`, `matrixPitch`, `fitMark`; CSS sync |
| `lib/homepage/evidence.test.ts` | modify | evidence length bound |
| `components/home/Hero.tsx` | modify | new cells |
| `components/home/Identity.tsx`, `GetInTouch.tsx` | modify | buttons in the identity cell, badge clear marks |
| `components/home/Stats.tsx` | modify | three stat cells with clips |
| `components/home/StatClip.tsx` | create | one clip's server-rendered SVG |
| `components/home/Wordmark.tsx` | modify | one cell, `fitMark` |
| `components/home/Matrix.tsx` | modify | key's first line, glyph radius |
| `components/home/HeroInteractions.tsx` | modify | new geometry, clip replay, `data-idle` |
| `components/home/HeroIndex.tsx` | modify | phone 2 x 2 |
| `components/home/Strip.tsx` | modify | LED board markup |
| `lib/starter-pack/layout.ts`, `layout.test.ts` | modify | right-hung card, hidden rule |
| `components/starter-pack/StarterPack.tsx` | modify | several clear marks, hidden card |
| `app/layout.tsx` | modify | the sheet wrapper |
| `app/globals.css` | modify | grid, stats, clips, strip, phones, sheet, footer, colours |
| `lib/homepage/tokens.test.ts` | modify | colours, motion, hologram tests out |
| Hologram files (Task 7 list) | delete | |
| `scripts/verify-simplification.sh` | modify | C36 hologram gone, C37 old hero cells gone |
| `scripts/overflow-audit.js` | modify | desktop short screens, vertical check |
| `CLAUDE.md`, `docs/design-system.md`, `.claude/skills/design-system/SKILL.md`, `docs/superpowers/specs/2026-12-10-homepage-grid-design.md` | modify | brought in line |

---

### Task 1: One-word stat labels and the shorter strip copy

**Files:**
- Modify: `lib/stats.ts`, `lib/stats.test.ts`, `lib/homepage/content.ts`, `lib/homepage/content.test.ts`
- Modify: `docs/superpowers/specs/2026-12-10-homepage-grid-design.md` (its strip copy line only)

**Interfaces:**
- Produces: `heroStats[i].n` = `"1M+"`, `"12+"`, `"5+"`; `heroStats[i].c` = `"users"`, `"shipped"`, `"years"`. `STRIP_PHRASES` = `["Open to work", "Design engineer for AI and Web3 teams"]` (the address stays `contactEmail`, rendered after them by `Strip.tsx`, so the run reads the spec's three items).

- [ ] **Step 1: Write the failing tests.** In `lib/stats.test.ts`: `heroStats.map(s => s.n)` equals `["1M+", "12+", "5+"]`; `heroStats.map(s => s.c)` equals `["users", "shipped", "years"]`; each `c` matches `/^\S+$/` (one word); `stats` is untouched (`stats.slice(0, 3).map(s => s.n)` still `["1M+", "12+", "30+"]`, and `stats.find(s => s.n === "5+ yrs")?.c` still `"building web apps"`). In `content.test.ts`: `STRIP_PHRASES` equals the two phrases above; the em-dash test still covers them.
- [ ] **Step 2:** `npx vitest run lib/stats.test.ts lib/homepage/content.test.ts` fails on the new expectations.
- [ ] **Step 3:** In `heroStats`, override `c` on each spread (and `n: "5+"` on the third); leave `stats` alone (the OG card and `app/markdown/route.ts` read it). Set `STRIP_PHRASES` and fix its doc comment.
- [ ] **Step 4:** The same command passes; `npx tsc --noEmit` clean; `grep -rn "heroStats" app components lib` shows only `Hero.tsx`, `Stats.tsx`, `lib/homepage/evidence*` and tests (spec audit 7).
- [ ] **Step 5:** In the homepage-grid spec, replace the strip copy line with the new two phrases plus the address and a pointer to the intro spec. Confirm `data/agent-memory.md` needs no change (its long wording stays).
- [ ] **Step 6: Commit** `Shorten the hero stat labels and the strip copy`.

### Task 2: Dot clip layouts and their motion tokens

**Files:**
- Create: `lib/homepage/clips.ts`, `lib/homepage/clips.test.ts`
- Modify: `lib/motionVariants.ts`, `app/globals.css` (`:root` motion tokens only), `lib/homepage/tokens.test.ts`

**Interfaces:**
- Produces:
  ```ts
  export const CLIP = { n: 7, cell: 8, rLit: 2.4, rOff: 1.1 } as const;
  export type ClipDot = { x: number; y: number; t: number; sig: boolean }; // t: ms after the clip starts; sig: spearmint and pulsing
  export function reachClip(): ClipDot[];
  export function shippedClip(): ClipDot[];
  export function yearsClip(years: number): ClipDot[];
  export function clipStart(index: number): number; // CLIP_LEAD_MS + index * CLIP_GAP_MS
  ```
- In `lib/motionVariants.ts`: `duration.clipDot = 0.24`, `duration.clipPulse = 2.4`, `export const CLIP_LEAD_MS = 300`, `export const CLIP_GAP_MS = 260`. CSS mirrors: `--duration-clip-dot: 240ms`, `--duration-clip-pulse: 2.4s`, `--clip-lead: 300ms`, `--clip-gap: 260ms`.

- [ ] **Step 1: Write the failing tests** (`clips.test.ts`):
  - every dot of every clip has integer `x`, `y` in `0..6` and no two dots share a cell;
  - `reachClip()`: exactly one `sig` dot, at `(3, 3)` with `t === 0`; all 8 ring-1 cells lit; deterministic (two calls deep-equal); every non-centre `t` lies in `[140 * d, 140 * d + 60)` where `d` is the Chebyshev distance from `(3, 3)`;
  - `shippedClip()`: 12 dots; the 11 non-sig at `x ∈ {0,2,4,6}`, `y ∈ {1,3,5}` minus `(6,5)`, `t` strictly rising in row-major order (`t = i * 70`, `i` from 1); the 12th is `(6, 5)`, `sig`, `t === 960`;
  - `yearsClip(5)`: columns `x = 1..5`, column `i` (0-based) `i + 2` dots tall from the bottom row (`y = 6` up), `t = i * 160 + k * 40`; only the top dot of the last column is `sig`;
  - `yearsClip(7)`: columns `x = 0..6`, column `i` is `i + 1` tall (7 at most); `yearsClip(9)` equals `yearsClip(7)` (the last 7 years; spec answer 6); `yearsClip(1)` is one column at `x = 3`, two dots, its top `sig`;
  - `clipStart(0) === 300`, `clipStart(2) === 820`.
  - In `tokens.test.ts` ("mirrors the new motion tokens in CSS"): the four values above, read from `:root`.
- [ ] **Step 2:** `npx vitest run lib/homepage/clips.test.ts lib/homepage/tokens.test.ts` fails.
- [ ] **Step 3: Implement.** Column offset for `yearsClip`: `Math.floor((7 - n) / 2)` with `n = Math.min(years, 7)`; height `i + 1 + (n < 7 ? 1 : 0)`. `reachClip` is the mockup's algorithm exactly (it fixes the pattern):
  ```ts
  let seed = 11;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const keep = [1, 1, 0.75, 0.45];
  // row-major over y then x; d = Chebyshev distance to (3,3)
  // d === 0 -> { t: 0, sig: true }; else if (rnd() < keep[d]) -> { t: d * 140 + rnd() * 60 }  (round t to whole ms)
  ```
  Add the tokens to `motionVariants.ts` and `:root`.
- [ ] **Step 4:** Tests pass; `npx tsc --noEmit` clean.
- [ ] **Step 5: Commit** `Add the stat clips' dot layouts and motion tokens`.

### Task 3: The desktop first screen on one spine

The biggest task: the grid, its maths, the cells, the wordmark in one cell, the stats as three cells, the timeline that fits its row, the key's new cell. Two commits.

**Files:**
- Modify: `lib/homepage/grid.ts`, `lib/homepage/grid.test.ts`, `lib/homepage/evidence.test.ts`
- Modify: `components/home/Hero.tsx`, `Identity.tsx`, `GetInTouch.tsx`, `Stats.tsx`, `Wordmark.tsx`, `Matrix.tsx`, `HeroInteractions.tsx`
- Modify: `app/globals.css` ("Homepage grid" desktop block and "Homepage stats and timeline")

**Interfaces:**
- Consumes: Task 1's labels.
- Produces (in `lib/homepage/grid.ts`):
  ```ts
  export const HERO = {
    spine: 0.303,                    // L1; content columns are three equal thirds of the rest
    rows: { mark: 0.3, lede: 0.2, stats: 0.14, strip: 0.105 }, // fractions of --hero-h; the timeline row is 1fr
    statsMin: 120,                   // px floor of the stats row
    pad: 0.0125, padMax: 20,         // --pad: min(1.25vw, 20px) (the cap is wired in Task 8)
    minHeight: 640, dockRevealAt: 0.85,
    tagRatio: 0.21,
  } as const;
  export function heroCols(width: number): number[];   // 5 edges: [0, L1, L1 + t, L1 + 2t, width]
  export function cellAt(x: number, y: number, cols: number[], rows: number[]): Rect | null; // cols 5 edges, rows 6 edges
  export function focusAt(x: number, y: number, g: { cols: number[]; rows: number[] }): Spot | null;
  export function matrixPitch(width: number, height: number, months: number, rows?: number): number; // min(width / months, height / rows), rows defaults to ROWS
  export function fitMark(m: { ink: Ink; tagWidthAt100: number }, box: { from: number; to: number; gap: number; maxSize: number }):
    { word: { size: number; x: number }; tag: { size: number; x: number; weight: 300 | 400 } };
  export const EVIDENCE_MAX_CHARS = 52; // two lines of 12px mono in a 1024px stat cell (about 205px, 28 chars a line, less wrap slack); today's longest is 33
  ```
  `fitTag` and the old `HERO.cols` / `HERO.base` / `HERO.strip` are deleted (spec audit 12). `fitInk`, `scrollEdges`, `tipOver`, `Rect`, `Ink` stay.
- Cell markup contract (CSS and the island rely on it): `[data-cell="identity"]` (carries `data-badge-cell`), `[data-cell="wordmark"]` (one cell, both SVGs), `[data-cell="lede"]`, `[data-cell="index"]`, `[data-cell="key"]` (empty, `aria-hidden`), three `[data-cell="stat"][data-stat="reach" | "ship" | "years"]`, `[data-cell="timeline"]` (holds `Matrix`), `[data-cell="strip"]`. No `contact`, `tag`, `gap-left`, `gap-mid`, `stats` or `data-rule` cells.

- [ ] **Step 1: Write the failing maths tests** (`grid.test.ts`, replacing the old `cellAt`, `focusAt`, `fitTag`, pitch and CSS-sync cases; keep `fitInk`, `scrollEdges`, `tipOver`). At `W = 1440` with `cols = heroCols(1440)` = `[0, 436.32, 770.88, 1105.44, 1440]` (to 2 dp) and `rows = [0, 270, 450, 576, 805.5, 900]`:
  - `cellAt` over the identity cell at `(100, 100)` and `(100, 400)` returns `{ x0: 0, x1: cols[1], y0: 0, y1: 450 }`; the wordmark at `(500, 100)` and `(1300, 100)` returns cols[1] to 1440, rows 0 to 270; the lede at `(500, 300)` and `(900, 300)` returns cols[1] to cols[3]; the index at `(1200, 300)` returns cols[3] to 1440; the key at `(100, 500)` and `(100, 700)` returns 0 to cols[1], 450 to 805.5; each stat cell alone at `(600, 500)`, `(900, 500)`, `(1200, 500)`; the timeline at `(600, 700)` and `(1300, 700)` returns cols[1] to 1440, 576 to 805.5; the strip `(500, 850)` and `y === rows[4]` are `null`.
  - `focusAt` is `"reach"`, `"ship"`, `"years"` across `cols[1]..cols[2]`, `cols[2]..cols[3]`, `cols[3]..W` for `rows[2] <= y < rows[3]`; `null` left of `cols[1]`, above `rows[2]` and from `rows[3]` down.
  - `matrixPitch(1000, 133, 60)` is `133 / 8`; `matrixPitch(600, 400, 60)` is `10`; `matrixPitch(w, h, m, 4)` honours `rows`.
  - `fitMark` with `ink = { left: -12, right: 718 }`, `tagWidthAt100 = 495`, box `{ from: 454, to: 1422, gap: 32, maxSize: 1000 }`: the word's ink starts at `from` (`word.x - (ink.left * size) / 200 ≈ from`), the tag ends at `to` (`tag.x + tagWidthAt100 * tag.size / 100 ≈ to`, within 1px), the gap between them is `>= 31` and `<= 33`, `tag.size === Math.round(0.21 * word.size)`. With `maxSize: 120`: `word.size === 120`, the word still starts at `from`, the tag still ends at `to`, gap `> 32`. `weight` is 300 from a 28px tag, else 400.
  - `evidence.test.ts`: for each `heroStats` entry, `statEvidence(stat, buildTimeline({...real data, now: new Date("2026-12-11")}), organizations).length <= EVIDENCE_MAX_CHARS` (Review Focus 2).
- [ ] **Step 2:** `npx vitest run lib/homepage` fails on them.
- [ ] **Step 3: Implement the maths** in `grid.ts`. `fitMark`: solve one size so word ink + `gap` + tag width fill `to - from`, with the tag `tagRatio` of the word; then `size = Math.min(size, maxSize)`; the word's ink starts at `from`, the tag ends at `to` (space-between, so a capped size widens the gap). Rewrite the doc comments (the 2026-12-10 "the first screen grows" rule is reversed).
- [ ] **Step 4:** `npx vitest run lib/homepage` passes (the CSS-sync test comes in Step 6). Commit `Lay the first screen's maths on one spine`.
- [ ] **Step 5: Write the failing CSS-sync tests** (`grid.test.ts`, "keeps the CSS grid on the same fractions"), reading `app/globals.css`:
  - `grid-template-columns: 30.3% repeat(3, minmax(0, 1fr));` inside the desktop hero block, and the sections' `grid-template-columns: 30.3% minmax(0, 1fr);` still present;
  - `--hero-h: max(100dvh, 640px);` and `grid-template-rows: calc(var(--hero-h) * 0.3) calc(var(--hero-h) * 0.2) max(calc(var(--hero-h) * 0.14), 120px) minmax(0, 1fr) calc(var(--hero-h) * 0.105);` (built from `HERO`);
  - `.home-hero {` desktop block has `height: var(--hero-h);` and `overflow-y: clip;`, and no `min-height` (Review Focus 1);
  - `--mx-pitch: min(100cqw / var(--months), 100cqh / 8);` and `.matrix-area` has `container-type: size;` (8 from `ROWS`);
  - CSS contains none of `data-rule`, `data-cell="contact"`, `data-cell="tag"`, `gap-left`, `gap-mid`, `data-cell="stats"`, and no `background-position` rule on `.home-hero .matrix` (the L3 line);
  - the stat separators: `[data-stat="reach"]` and `[data-stat="ship"]` carry a right border, `[data-stat="years"]` none; `.stat-evidence` has `text-align: right` and `overflow-wrap: anywhere`;
  - the key: `.home-hero .matrix-key` keeps `bottom: 0` and its width `calc(100% * 0.303 / 0.697 - 2 * var(--pad))`, and its first line is rendered (`Matrix.tsx` contains `to now, a dot a month`);
  - the leader: `.matrix-leader` has `top: var(--s-1)` inside the timeline cell (it starts in the timeline row, so it never enters a stat cell; spec audit 3).
  Keep the footer assertion as it is (Task 8 changes it).
- [ ] **Step 6:** `npx vitest run lib/homepage/grid.test.ts` fails.
- [ ] **Step 7: Rebuild the markup.** `Hero.tsx`: the cells in the contract above, in source order identity, wordmark, lede, index, key, three stats, timeline, strip, then `DockAway` and `.home-badge` (unchanged). `Identity.tsx` keeps its content and gains `GetInTouch` at the cell's bottom (the cell is a flex column, `justify-content: space-between`); the name block's wrapper carries `data-badge-clear`. `GetInTouch.tsx`: no `Hologram`, no `home-contact-link`; the stacked pair (`Button` "Get in touch" + `CopyEmailButton size="sm" showAddress`) in a `w-fit` wrapper with `data-badge-clear`, shown at every width for now (Task 7 lays the phone pair). `Stats.tsx` returns the three stat cells (`data-cell="stat"`, `data-stat`, class `home-cell stat`), numeral then label at the cell's bottom, right-aligned; leave a `<StatClip>` slot out until Task 5. `Matrix.tsx`'s key gains a first line `{t.startYear} to now, a dot a month` (`.matrix-key-span`, its own line).
- [ ] **Step 8: Rewrite `Wordmark.tsx`** to one `[data-cell="wordmark"]` cell holding both SVGs on one baseline at its bottom. Desktop box: `from` = the cell's left + pad, `to` = the cell's right − pad, `gap` = the computed `--s-4` (read from the cell's style), `maxSize` = the cell's content height / `(ASCENT + DROP)`; all measured from the cell through the existing `ResizeObserver`, never `100vw`. Phone box (below 1024px): the same rule between the cell's content edges. Keep `WORDMARK_INK`, `TAG_WIDTH_AT_100`, the canvas re-measure and the dev log.
- [ ] **Step 9: Rewrite the desktop CSS** ("Homepage grid", `(width >= 1024px)`): the columns and rows from Step 5; grid areas: identity `1 / 1 / 3 / 2` (right and bottom border), wordmark `1 / 2 / 2 / 5` (bottom border), lede `2 / 2 / 3 / 4` (bottom border, no right border), index `2 / 4 / 3 / 5` (bottom border), key `3 / 1 / 5 / 2` (right border), stats `3 / 2`, `3 / 3`, `3 / 4` (bottom border; right border on the first two), timeline `4 / 2 / 5 / 5`, strip `5 / 1 / 6 / 5`. Group with space, not lines: no other borders. The timeline cell is the matrix's container (`.matrix-area`, `container-type: size`, padding `0 var(--pad)`, matrix on its foot, left-aligned when narrower than the cell). Delete the `data-rule`, L3-background, contact, tag and gap rules and the `.home-mark` absolute rule for the tag cell. Update the block's header comment.
- [ ] **Step 10: Update `HeroInteractions.tsx`.** `measure` expects 5 column edges and 6 row edges; `Geometry` drops `matrixTop`; `focusAt(x, y, { cols, rows })`; the resize observer watches the hero and the timeline cell (not `[data-cell="stats"]`). The doc comment names the new cells.
- [ ] **Step 11: Verify.** `npm test` all pass; `npx tsc --noEmit` clean; `npm run lint` 0 errors; `bash scripts/verify-simplification.sh` exit 0; `npm run build` OK; `bash scripts/home-first-load.sh` at most 274185.
- [ ] **Step 12: Commit** `Rebuild the desktop first screen on one spine`.

### Task 4: The badge in the identity cell

**Files:**
- Modify: `lib/starter-pack/layout.ts`, `lib/starter-pack/layout.test.ts`, `components/starter-pack/StarterPack.tsx`

**Interfaces:**
- Consumes: `[data-badge-cell]` on the identity cell; two `[data-badge-clear]` elements (Task 3).
- Produces: `layout(...)` returns `{ scale, w, h, anchorX, anchorY, visible: boolean }`. `BadgeCell` unchanged in shape (`clear` is now the larger right edge of all clear marks).

- [ ] **Step 1: Write the failing tests** (`layout.test.ts`): with cell `{ left: 0, right: 388, base: 450, clear: 180 }` the card is `118` wide and its right edge is `388 - 16`; with `clear: 250` the card shrinks to `floor(388 - 16 - 266) = 106` and keeps its right edge; with `clear: 300` (less than `minWidth` 64 between `clear + gap` and `right - inset`) `visible` is `false`; with `cell === null`, `visible` is `true` and the fallback holds; the rest position still puts the card's bottom `CELL_FIT.rise` above `base`. Replace the old centring cases.
- [ ] **Step 2:** `npx vitest run lib/starter-pack` fails.
- [ ] **Step 3: Implement.** `fit` places the card's right edge `inset` inside `cell.right` (no centring) and returns `null` when `to - from < minWidth`; `layout` maps `null` to `visible: false` (keeping the base scale so nothing divides by zero). Update the header comment (identity cell, rows 1 to 2, from 1280px).
- [ ] **Step 4: Update `StarterPack.tsx`.** `CLEAR_SELECTOR` matches every `[data-badge-clear]` (`querySelectorAll`); `clear` is the largest right edge; observe each. When `visible` is false, render the root without the world (no card, no strap, the loop idle). Comments name the identity cell.
- [ ] **Step 5:** `npm test` passes; `npx tsc --noEmit`; `npm run lint`; `npm run build`; `bash scripts/check-starter-pack-bundle.sh` exits 0.
- [ ] **Step 6: Commit** `Hang the badge in the identity cell`.

### Task 5: Dot clips on screen, their replay, and pulses that rest

**Files:**
- Create: `components/home/StatClip.tsx`
- Modify: `components/home/Stats.tsx`, `components/home/HeroInteractions.tsx`, `app/globals.css` ("Homepage stats and timeline"), `lib/homepage/tokens.test.ts`, `CLAUDE.md` (motion bullet)

**Interfaces:**
- Consumes: `CLIP`, `ClipDot`, `reachClip`, `shippedClip`, `yearsClip`, `clipStart` (Task 2); `timeline.months` for the years count (`Math.ceil(t.months / 12)`).
- Produces: `StatClip({ dots, index }: { dots: ClipDot[]; index: number })`, a server component: `<span class="stat-clip" data-play="load" style="--clip-start: {clipStart(index)}ms" aria-hidden>` around one SVG (`viewBox="0 0 56 56"`): an unlit dot (`.clip-off`, `r` 1.1) in every cell, then each lit dot `<circle class="clip-on" data-sig? style="--t: {t}ms">` (`r` 2.4).
- Attributes: `[data-hero][data-idle]` (off screen or tab hidden, set by the island); `.stat-clip[data-play="load" | "replay"]`.

- [ ] **Step 1: Write the failing CSS tests** (`tokens.test.ts`, new "stat clips" case): `.clip-on` fills `hsl(var(--foreground))` (`--foreground` and `--background` are bare HSL triplets; `--signal`, `--dot-off` and the other homepage tokens are full colours), `[data-sig]` fills `var(--signal)`, `.clip-off` fills `var(--dot-off)` (spec audit 10; no literal colours in these rules); the entrance keyframe animates `opacity` and `transform` only, over `var(--duration-clip-dot)` with `var(--ease-out)`, delayed by `calc(var(--clip-start) + var(--t))` under `[data-play="load"]` and `var(--t)` under `[data-play="replay"]`; the pulse animates `fill-opacity` over `var(--duration-clip-pulse)` `ease-in-out infinite`; both live only inside `@media (prefers-reduced-motion: no-preference)` and under `body:not(:has(.no-script))`; `[data-boot="off"]` drops the load entrance but keeps the pulse; `[data-hero][data-idle]` sets `animation-play-state: paused` on the clip dots and on `.matrix .lit` (Review Focus 5). Clip size `56px` desktop, `40px` below 1024px.
- [ ] **Step 2:** `npx vitest run lib/homepage/tokens.test.ts` fails.
- [ ] **Step 3: Render the clips.** `Stats.tsx` puts a `StatClip` in each stat cell's top-left corner (absolute, at `--pad`): `reachClip()` for reach (index 0), `shippedClip()` for ship (1), `yearsClip(Math.ceil(t.months / 12))` for years (2). Write the CSS in "Homepage stats and timeline".
- [ ] **Step 4: Wire the island.** In `HeroInteractions.tsx`: one `IntersectionObserver` on the hero plus a `visibilitychange` listener set or clear `data-idle` on the hero (no second observer anywhere; `DockAway` keeps its own sentinel). Replay: on `pointerenter` of a `[data-stat]` (hover devices from 1024px) and on a tap of a `[data-stat]` below 1024px, remove the clip's `data-play`, force a reflow (`void el.offsetWidth`), and set `data-play="replay"`. Nothing under reduced motion. Disconnect everything in the cleanup.
- [ ] **Step 5:** Add the clips to CLAUDE.md's motion bullet: a sanctioned first-view entrance beside the matrix boot; the numbers never move (not a count-up).
- [ ] **Step 6:** `npm test`, `npx tsc --noEmit`, `npm run lint`, `bash scripts/verify-simplification.sh`, `npm run build`, `bash scripts/home-first-load.sh` (at most 274185).
- [ ] **Step 7: Commit** `Draw the stat clips and rest the pulses off screen`.

### Task 6: The LED strip and readable year glyphs

**Files:**
- Modify: `components/home/Strip.tsx`, `components/home/Matrix.tsx`, `app/globals.css` (tokens, strip block), `lib/homepage/tokens.test.ts`

**Interfaces:**
- Consumes: `STRIP_PHRASES` (Task 1), the strip row `0.105` (Task 3).
- New tokens: `--strip-led-off` (an unlit dot one step above `--strip-bg`), `--strip-lit` (`#22c7ad` in both themes, the spearmint "Open to work"), and the warm white stays `--strip-fg`.

- [ ] **Step 1: Write the failing tests** (`tokens.test.ts`): light `--dot-year` is `hsl(35 10% 68%)` and `--dot-year-strong` is `hsl(35 9% 56%)`; in both themes `contrast(--dot-year, --background)` is within `[2.1, 2.6]` and `contrast(--dot-year-strong, --background)` within `[3.0, 3.6]`; ship dots stay above them (`contrast(--foreground, --background) > contrast(--dot-year-strong, --background)`); `--strip-lit` is `#22c7ad` in `:root` and dark; `contrast(--strip-lit, --strip-bg)` and `contrast(--strip-fg, --strip-bg)` are at least 4.5 in both themes; the strip's words are `font-dot` with `text-transform: uppercase` in CSS; the dot grid is a `radial-gradient` on the strip (no `url(` in the strip block); no `filter` and no animated `text-shadow` in it. `Matrix.tsx` has `R_GLYPH = 2.3`.
- [ ] **Step 2:** `npx vitest run lib/homepage/tokens.test.ts` fails.
- [ ] **Step 3: Implement.** Colours: light per the spec; pick the dark pair to land in the ranges above. Strip markup: phrases and the address in Doto 900 (`font-dot`), each `li` carrying `data-lit` for "Open to work"; the separator is an inline SVG 5 x 5 dot star in `--strip-dim` (no `✦`, which Doto lacks); remove the mono class from the address. CSS: the face `--strip-bg` with a static `radial-gradient` dot grid at a 7px pitch in `--strip-led-off`; words about 48% of the strip's height (`font-size: calc(var(--hero-h) * 0.105 * 0.48)` on desktop, `calc(56px * var(--k) * 0.48)` on phones), `letter-spacing: 0.02em` through a tracking token in `tailwind.config.ts` if used as a class (C02); a soft static `text-shadow` glow. The phone strip height becomes `calc(56 * var(--kpx))` (`--phone-strip`). Behaviour untouched: drift, hover pause, the button, reduced-motion and no-JS stills, the repeats count re-checked against the new run width (its comment says how).
- [ ] **Step 4:** `npm test`, `npx tsc --noEmit`, `npm run lint`, `bash scripts/verify-simplification.sh` (C13: never `Marquee`), `npm run build`.
- [ ] **Step 5: Commit** `Light the strip as an LED board and darken the year glyphs`.

### Task 7: Phones in reading order, and the hologram deleted

**Files:**
- Modify: `app/globals.css` (phone hero block and its tokens), `components/home/HeroIndex.tsx`, `components/home/GetInTouch.tsx`, `components/home/Identity.tsx`, `scripts/verify-simplification.sh`, `lib/homepage/tokens.test.ts`, `lib/homepage/grid.test.ts`, `package.json`
- Delete: `components/home/Hologram.tsx`, `lib/holo.ts`, `lib/holo.test.ts`, `lib/holoSoft.ts`, `lib/holoSoft.test.ts`, `scripts/render-holo-soft.ts`, `public/home/holo-soft.webp`; the `holo:soft` script; `duration.holoDrift`, `ease.drift`, `--duration-holo-drift`, `--ease-drift`, `@keyframes holo-drift`, every `.home-holo*` and `.home-contact-link` rule, `--phone-index-row`, the contact cell's `--ring` pin. **Keep** `lib/starter-pack/holo.ts` (the badge's foil).

**Interfaces:**
- Consumes: Task 3's cells. Below 1024px the cells stack in source order, which is the spec's reading order.

- [ ] **Step 1: Write the failing tests.** `grid.test.ts` (phone case): inside `(width < 1024px)` the hero is one column, `max-width: var(--phone-max)`, full-width row hairlines (each cell's bottom border), no margin-line or middle-line backgrounds; `.hero-ctas` is `display: flex; flex-wrap: wrap` with children `flex: 1 1 0` and no `min-width: 0` (Review Focus 4: a refused copy's address wraps the pair onto two rows); the identity cell has no bottom border (the buttons are one group with it); the index is `grid-template-columns: 1fr 1fr` with each link `min-height: calc(52 * var(--kpx))`, a right border on odd items and a bottom border on the first two; the stats are `repeat(3, minmax(0, 1fr))` with a left border from the second; `--phone-index-row` appears nowhere. `verify-simplification.sh` gains **C36** (`absent` for each deleted file; `count 0` for `Hologram|holoSoft|holo-soft|home-holo|home-contact-link|holo-drift|holoDrift|ease\.drift|--ease-drift|render-holo-soft` over `app components lib scripts package.json`, written so `lib/starter-pack/holo` does not match) and **C37** (`count 0` for `data-rule|data-cell="(contact|tag|gap-left|gap-mid|stats)"` over `app components lib`). Remove the hologram cases from `tokens.test.ts`.
- [ ] **Step 2:** `npx vitest run lib/homepage` and `bash scripts/verify-simplification.sh` both fail.
- [ ] **Step 3: Delete the hologram** and its leftovers (list above); `GetInTouch.tsx` keeps only the pair, which carries `hero-ctas` (side by side below 1024px, stacked from 1024px), "Copy email" as the copy label below 1024px and the address from 1024px (render both labels and show one by CSS, or a prop; the refused label is unchanged, so the announcement from `copyAnnouncement` still fires).
- [ ] **Step 4: Rewrite the phone hero CSS** per the spec's "Phones" list and `phone.html`: identity, the button pair under it with no divider, then hairlines before the wordmark row (fitted by `fitMark` between the margins), the lede, the 2 x 2 index, the three stats (clip 40px on top, numeral right-aligned, one-line label), the key then the sideways timeline (unchanged behaviour: opens at now, fades, tap tooltips), the strip. Keep `k`, `--m`, `--kpx`, `--phone-*`, the dock-away region, and the `--s-*` insets. `HeroIndex.tsx` drops `h-(--phone-index-row)` for the 2 x 2 rule and keeps `lg:h-7 lg:text-body`.
- [ ] **Step 5:** `npm test`, `npx tsc --noEmit`, `npm run lint`, `bash scripts/verify-simplification.sh` exit 0 (C36 and C37 proven to fail first by restoring one line, then reverted), `npm run build`, `bash scripts/home-first-load.sh` (at most 274185).
- [ ] **Step 6: Commit** `Lay the phone intro in reading order; delete the hologram`.

### Task 8: The 1600px sheet, the strip's bleed, and the footer on the spine

**Files:**
- Modify: `app/layout.tsx`, `app/globals.css` (`:root`, the `--pad` rule, the strip cell, the footer block), `lib/homepage/grid.ts` (nothing new unless the footer test needs a constant), `lib/homepage/grid.test.ts`

**Interfaces:**
- Produces: `--sheet-max: 1600px` in `:root`; `.sheet` wrappers in `app/layout.tsx` inside `#top`. `{children}` and `<Footer />` sit in different parents today (`{children}` beside `<Navbar />`, which renders the dock, inside the `relative z-10` div; `<Footer />` after it), so there are two: `<div className="sheet">{children}</div>` and `<div className="sheet"><Footer /></div>`, stacked with no gap so the side hairlines run on. `<Navbar />` stays outside both.

- [ ] **Step 1: Write the failing tests** (`grid.test.ts`): `--pad: min(1.25vw, 20px);` occurs once; `.sheet` has `max-width: var(--sheet-max)` and `margin-inline: auto`, and `border-inline: 1px solid var(--line)` only inside `(width > 1600px)`; `app/layout.tsx` contains `<div className="sheet">{children}</div>` and a `.sheet` around `<Footer />`, and `<Navbar />` is in neither (string checks); the strip cell bleeds with a `::before` (`inset-inline: calc(-1 * 100vmax)`, the strip's face and dot grid) and `clip-path: inset(0 -100vmax)`, and no `100vw` appears in the strip rules; `#top` has `overflow-x: clip` (a rule on `#top` in `app/globals.css`; today only `.site-footer` clips) so the bleed never scrolls the page; the hero is `overflow-x: visible` with `overflow-y: clip`. Footer: if Step 3 keeps the spine plus thirds, `.site-footer` has `grid-template-columns: 30.3% repeat(3, minmax(0, 1fr));`; otherwise the test pins today's `30.3% 17.7% 26.5% 25.5%` on its own fractions (spec answer 5).
- [ ] **Step 2:** `npx vitest run lib/homepage/grid.test.ts` fails.
- [ ] **Step 3: Implement** the token, the wrapper, the border, the pad cap and the bleed (spec answers 3 and audit 9: the bleed paints over the sheet's side hairlines). Footer: try the spine plus three equal columns; it stays only if the Elsewhere column's longest handle line fits about 235px at 1024px (measure the string widths at the footer's `text-ui`/`text-meta` sizes with the canvas-free estimate `chars * 0.6 * fontSize` for mono and `chars * 0.5 * fontSize` for sans, and note the numbers in the commit body); else keep today's columns.
- [ ] **Step 4:** `grep -n "vw" app/globals.css` and confirm every desktop `vw` use either stops growing by 1600px (the clamps already do: `--fs-title` caps at 4rem near 1548px) or reads the sheet; note the result in the commit body.
- [ ] **Step 5:** `npm test`, `npx tsc --noEmit`, `npm run lint`, `bash scripts/verify-simplification.sh`, `npm run build`, `bash scripts/home-first-load.sh`, both bundle checks.
- [ ] **Step 6: Commit** `Cap the site at a 1600px sheet; bleed the strip past it`.

### Task 9: The audit, the docs, and the gates

**Files:**
- Modify: `scripts/overflow-audit.js`, `CLAUDE.md`, `docs/design-system.md`, `.claude/skills/design-system/SKILL.md`, `docs/superpowers/specs/2026-12-10-homepage-grid-design.md`, `public/.well-known/llms.txt` and `app/markdown/route.ts` only if they describe the first screen's layout

- [ ] **Step 1: Extend the overflow audit** (spec audit 11): add the desktop sizes 1024x640, 1280x690, 1440x640 and 1470x830 to its header, drop `.home-holo` from `SKIP` and the header, and add a vertical check that logs an offender when `[data-hero]`'s `scrollHeight !== clientHeight` (from 1024px). `node --check scripts/overflow-audit.js` passes.
- [ ] **Step 2: Bring the docs in line.** CLAUDE.md: rewrite the "Homepage first screen" bullet (one spine, the cells, rows, no growth, the sheet), the badge bullet's placement (identity cell, right-hung, hidden when it cannot fit; drop "contact cell" and the hologram), the footer bullet's columns (per Task 8), the "Every CTA" exclusions (the phone hologram cell is gone), the starter pack's `layout` description, and add the sheet and `--sheet-max` to the measure/padding notes. `docs/design-system.md` and the skill: the sheet, the strip's LED look and its tokens, the clip tokens, the new year colours. The homepage-grid spec: a note at the top that the intro spec supersedes its "Desktop" first screen and phone first screen. No em-dashes anywhere.
- [ ] **Step 3: Leftover sweep** (gotcha from phase 1: grep labels as well as identifiers): `grep -rnE "contact cell|badge cell|hologram|Hologram|data-rule|gap-mid|gap-left|HERO\.cols|HERO\.base|HERO\.strip|fitTag|matrixTop|phone-index-row" app components lib scripts CLAUDE.md docs/design-system.md .claude/skills` returns only intentional history (spec files) or nothing.
- [ ] **Step 4: Run every gate** and record the outputs for the handoff: `npm test`, `npx tsc --noEmit`, `npm run lint` (0 errors), `bash scripts/verify-simplification.sh` (exit 0), `npm run build`, `bash scripts/home-first-load.sh` (at most 274185), `bash scripts/check-vice-hunt-bundle.sh`, `bash scripts/check-starter-pack-bundle.sh`.
- [ ] **Step 5: Commit** `Extend the overflow audit and bring the docs in line with the intro`.
- [ ] **Step 6:** Whole-branch review (superpowers:requesting-code-review, most capable model) against this plan and the spec, one fix wave, then update `docs/HANDOFF.md`: what shipped and how it was verified, the Manual checks for Shashwat (the six phone sizes and the four short desktop sizes in the overflow audit; the clips' play, replay and pulse; the strip in light and dark; the badge at 1280x640, 1440x900, 1920x1080 and its absence at 1024 to 1279; a refused copy on a 320px phone; the sheet's borders and the strip's bleed at 1920 and 2560; year glyphs in both themes), and the builder calls he has not confirmed.
