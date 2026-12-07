# Compact starter pack badge Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the hanging "OFFCOD8 STARTER PACK" blister card with a small paper ID badge (side strip + cropped figure) whose one round button drops the eight shipped bubbles in over the figure and, pressed again, lets them fall out.

**Architecture:** The lanyard rig, loop and mount stay. The bubble physics gain an open floor and a ceiling that only catches balls that have entered (pure, in `lib/starter-pack/bubbles.ts`), and a new pure `tray.ts` owns open / close / settle. The card face, strap and CSS are rewritten around new geometry constants in `lib/starter-pack/layout.ts`; the old pods, ticket, fonts, themes and their assets are deleted.

**Tech Stack:** Next.js 16, React 19, TypeScript, CSS modules, vitest.

**Spec:** `docs/superpowers/specs/2026-12-07-compact-badge-design.md`

## Global Constraints

- Card units are 2x the spec's design units: card 256 x 368, radius 20, strip 60 wide, window 196 x 368 (x 60), slot centred at the top, its centre at (128, 17). The world scale stays in today's range, so lanyard tuning (segments, gravity, breeze, entrance) carries over; on screen the badge is 128 CSS px wide at every desktop width (scale 0.5, the size Shashwat approved as "actual size" in the mockup).
- Colours from site tokens only, light values on both page themes (the badge is a paper object): paper `--background` `40 33% 98.5%`, window `--secondary` `38 20% 95.5%`, ink `--foreground` `35 9% 11%`, count `--muted-foreground` `35 7% 39%`, edge ring `--border-strong` `36 14% 81%`, accent amber 700 `#b45309`. CSS modules cannot read the light tokens under `.dark`, so the module declares them as `hsl(...)` literals, and a test holds them equal to `:root` in `app/globals.css`.
- Type is the site's own: `var(--font-sans)` (DM Sans) for the name, `var(--font-mono)` for the count. No `next/font` in the card chunk.
- No em-dashes in copy. No `text-[Npx]` (the module uses plain CSS px in card units, as today).
- Starter pack rules in `CLAUDE.md` stand: desktop only (1280px), loaded by `StarterPackMount` after load and idle, never SSR; one rAF loop only while on screen and visible; still under reduced motion; never play the clack in tests; `scripts/check-starter-pack-bundle.sh` must pass after `npm run build`.
- `components/gta6/track.ts` has an unrelated uncommitted change: stage files by name.

## Review Focus

1. **Toggling again mid-drop or mid-fall.** Expect no duplicate or lost bubble: balls still fully above the floor stay, the rest respawn above. Pinned in Task 1 (`reopens mid-fall without duplicates`).
2. **A hard poke on a resting bubble.** Expect it to bounce off the window's top edge, not leave the badge. Pinned in Task 1 (`an entered ball never leaves through the ceiling`).
3. **Reduced motion switched on while open or closed.** Expect bubbles at rest in place when open, none when closed, no drop. Pinned in Task 1 (`settleTray`).
4. **Pressing the button.** Expect it to toggle only: no card drag, no bubble poke, Enter and Space work. The hook's `pointerdown` must skip `[data-tray-button]`. Checked by hand (Task 2 step 7) since the hook has no DOM tests.
5. **A tilted or swinging card during the drop.** Expect spawned bubbles to stay between the walls and still land. Pinned in Task 1 (`spawned balls land inside a tilted card`).

---

### Task 1: Open floor, entering balls and the tray (pure physics)

**Files:**
- Modify: `lib/starter-pack/bubbles.ts`
- Modify: `lib/starter-pack/bubbles.test.ts` (the `ball()` helper gains `inside: true`)
- Create: `lib/starter-pack/tray.ts`
- Create: `lib/starter-pack/tray.test.ts`

**Interfaces:**
- Produces (bubbles.ts):
  - `Ball` gains `inside: boolean`: false while a spawned ball is still above the window; the ceiling clamps only balls with `inside` true; set true the first step its `y >= r`.
  - `Box = { w: number; h: number; floor?: boolean }`: `floor: false` removes the floor clamp in both the integrate step and the position passes (default true).
  - `createBalls` sets `inside: true` (unchanged otherwise).
  - `spawnBalls(defs: { id: string; r: number }[], box: Box, rand?: () => number): Ball[]`: in def order, `x = r + 6 + rand() * (w - 2r - 12)`, `y = -r - i * 44 - rand() * 20`, `vx = (rand() - 0.5) * 60`, `vy = 180`, `inside: false`, rest zero, `m = r²`.
  - `hasFallen(b: Ball, box: Box): boolean`: `b.y - b.r > box.h`.
- Produces (tray.ts):
  - `type Tray = { shown: boolean; balls: Ball[]; box: Box }`
  - `createTray(box: { w: number; h: number }): Tray`: hidden, no balls, floor closed.
  - `openTray(t: Tray, defs: { id: string; r: number }[], rand?: () => number): void`: `shown = true`, floor closed; keeps balls with `y <= h - r` (fully above the floor line), drops the rest, and spawns (with `spawnBalls`) only the def ids not kept, in def order.
  - `closeTray(t: Tray): void`: `shown = false`, `box.floor = false`.
  - `stepTray(t: Tray, dt: number, gravity: Vec): number[]`: `stepBalls`, then removes fallen balls in place (splice, no new array); returns the hit speeds.
  - `settleTray(t: Tray, defs: { id: string; r: number }[]): void`: shown → `createBalls` then 2400 steps of `stepBalls` upright with the floor closed; hidden → `balls.length = 0`.

- [ ] **Step 1: Write the failing tests**

In `bubbles.test.ts` (after updating `ball()`):
- `a spawned ball falls in through the top`: `spawnBalls([{id:"a", r:18}], {w:196,h:368}, seeded())`; first ball has `y + r <= 0` and `inside === false`; step 3 s upright; `inside === true`, `y` within `[r, h - r]`.
- `an open floor lets balls fall through`: `ball("a", 18, 98, 340)` in `{w:196,h:368,floor:false}`, 1 s of steps; `hasFallen` is true.

In `tray.test.ts` (defs inlined so this task stands alone: eight ids with radii 36, 30 and six of 18, the badge's sizes from Task 2; box `{ w: 196, h: 368 }`, Task 2's `WINDOW`):
- `opens hidden and empty`: `createTray` → `shown` false, `balls.length` 0.
- `drops every bubble in from above`: `openTray` → 8 balls, unique ids, every `y + r <= 0`, every `inside` false.
- `settles them on the floor`: open, 4 s of `stepTray` upright; every ball inside the box (`x` in `[r, w - r]`, `y` in `[r, h - r]`), no pair overlapping by more than 0.5, `ballsAtRest(balls, 2)`, and the lowest ball touches the floor (`max(y + r) >= h - 0.5`).
- `spawned balls land inside a tilted card`: open, 4 s with `frameGravity(0.35, {x:0,y:0})`; same bounds checks.
- `empties after closing`: open, settle 4 s, `closeTray`, 2 s of steps; `balls.length` 0.
- `reopens mid-fall without duplicates`: open, settle 4 s, close, step 0.12 s, `openTray`; 8 balls, unique ids; then 4 s of steps leaves all 8 inside and at rest.
- `an entered ball never leaves through the ceiling`: open, settle, `poke` every ball (seeded) 5 times with 0.3 s of steps between; every step, every ball's `y >= r - 0.5`.
- `settleTray`: shown tray → 8 balls inside the box and at rest with no steps taken after; hidden tray with balls → empty.

- [ ] **Step 2: Run to verify they fail**

Run: `npx vitest run lib/starter-pack/bubbles.test.ts lib/starter-pack/tray.test.ts`
Expected: FAIL (`spawnBalls` / `hasFallen` not exported; `./tray` not found).

- [ ] **Step 3: Implement** the interfaces above in `bubbles.ts` and `tray.ts`. Doc comments say what the open floor and `inside` are for. No allocation in `stepBalls`/`stepTray` beyond today's.

- [ ] **Step 4: Run to verify they pass**

Run: `npx vitest run lib/starter-pack`
Expected: all pass (old bubbles tests included).

- [ ] **Step 5: Commit**

```bash
git add lib/starter-pack/bubbles.ts lib/starter-pack/bubbles.test.ts lib/starter-pack/tray.ts lib/starter-pack/tray.test.ts
git commit -m "Starter pack: open floor, entering bubbles and the tray"
```

---

### Task 2: The badge

**Files:**
- Modify: `lib/starter-pack/layout.ts`, `lib/starter-pack/layout.test.ts`
- Modify: `lib/starter-pack/lanyard.ts` (`LANYARD.armLen`)
- Modify: `lib/starter-pack/config.ts`, `lib/starter-pack/config.test.ts`
- Rewrite: `components/starter-pack/Card.tsx`, `components/starter-pack/Lanyard.tsx`, `components/starter-pack/StarterPack.module.css`
- Modify: `components/starter-pack/StarterPack.tsx`, `components/starter-pack/useStarterPackSim.ts`
- Delete: `components/starter-pack/BubblePod.tsx`, `Pod.tsx`, `Ticket.tsx`, `fonts.ts`; `public/starter-pack/pods/` (4 files), `public/starter-pack/qr.svg`, `public/starter-pack/card-shadow.webp`, `public/starter-pack/mascot-shadow.webp`. Before deleting each asset, `grep -rn` its file name over the repo (excluding `node_modules`, `.next`, `docs/superpowers`); delete only if the starter pack was its only user.

**Interfaces:**
- Consumes: `Tray`, `createTray`, `openTray`, `closeTray`, `stepTray`, `settleTray` (Task 1); `poke`, `frameGravity` (bubbles.ts).
- Produces (layout.ts): `CARD = { w: 256, h: 368, radius: 20, strip: 60 }`, `WINDOW = { x: 60, y: 0, w: 196, h: 368 }`, `HOLE = { x: 128, y: 17 }`, `CARD_W = CARD.w`, `HANG_SCALE = { min: 0.4, max: 0.5 }`; `layout()` keeps its signature and formula.
- Produces (lanyard.ts): `LANYARD.armLen = CARD.h / 2 - HOLE.y` (167); import from layout.ts, which must not import lanyard.ts back.
- Produces (config.ts): `StarterPackConfig = { title: string; mascot: { src; width; height; alt }; bubbles: BubbleDef[] }` (drops subtitle, greeting, badge, stamp, sideLabel, shippedLabel, warning, `mascot.shadowSrc`, pods, ticket, themes, `ThemeId`, `PodDef`, `BUBBLE_BOX`, `formatTicketDate`); `title: "offcod8"`; radii swoopy 36, sloosh 30, the other six 18; `shippedCount(): string` → `"08"` (two digits).
- Produces (hook): `useStarterPackSim(...)` returns its refs plus `setShipped(open: boolean): void`, stable across renders.

- [ ] **Step 1: Write the failing tests**

`layout.test.ts`: keep the clearance test (it reads `CARD_W`); add `hangs the badge at its previewed size`: for widths 1280..2560 step 16, `CARD_W * scale` is close to 128. Add `the arm reaches the card's centre`: `LANYARD.armLen === CARD.h / 2 - HOLE.y`.

`config.test.ts`: replace the ticket, date and pod-fill tests with:
- `points at assets that exist` over `mascot.src` and every bubble `src`.
- `counts the shipped bubbles in two digits`: `shippedCount() === "08"`.
- `keeps Swoopy and Sloosh the biggest and fills 15 to 25% of the window`: area sum over `WINDOW.w * WINDOW.h`.
- `the bubbles fit across the window`: the biggest diameter `<= WINDOW.w / 2`.
- `mirrors the light tokens`: read `app/globals.css` and `components/starter-pack/StarterPack.module.css`; for each of `--background`, `--foreground`, `--secondary`, `--muted-foreground`, `--border-strong`, take its value from the first `:root` block and expect the module to contain `hsl(<that value>)`.
- keep `unique bubble ids` and `no em-dash`.

- [ ] **Step 2: Run to verify they fail**

Run: `npx vitest run lib/starter-pack`
Expected: FAIL (`CARD`, `HOLE`, `shippedCount` missing; armLen 317).

- [ ] **Step 3: Geometry and config**

Implement the layout, lanyard and config interfaces. Update the doc comments (the config header no longer mentions pods; layout.ts describes the badge).

- [ ] **Step 4: Card face, strap and styles**

`Card.tsx` (`{ tiltRef, ballsRef, shipped, onToggle }`), a `figure.card` with:
- `figcaption` (sr-only): `offcod8: a badge of Shashwat. Shipped: Swoopy, Sloosh, ...` (names from config).
- the slot (`.hole`, 52 x 10 at top 12, centred, inset shadow).
- `.strip` (60 wide, right border 1px ink at 20%), top to bottom: 10px amber dot, the name `offcod8` plus an amber `.` running bottom to top (`writing-mode: vertical-rl; rotate(180deg)`, 600 weight, 32px, tracking -0.03em), the count from `shippedCount()` (mono 13px, 500, tracking 0.08em, muted, also vertical). Padding 36 top, 16 bottom. All `aria-hidden`.
- `.win` (`overflow: hidden`, `--secondary`): the mascot `<img>` (alt from config, `loading="lazy"`, `draggable={false}`) as the cover: `position:absolute; height: 175%; left: 50%; translateX(-50%); top: 0`; above it `.balls` (`ref={ballsRef}`, `aria-hidden`, z above the figure, `pointer-events: none`) holding one `span[data-ball]` per bubble (today's `.ball` / `.tex` / `.shine` markup, `visibility: hidden` until the hook shows it); above both the button.
- the button: `<button type="button" data-tray-button aria-pressed={shipped} aria-label="Show what I shipped" onClick={onToggle}>` with an inner amber dot; 44 round at the window's bottom right, 14 in; paint from the mockup (`badge-drop.html`, `.bub`) in card units: white-to-ink-6% gradient, 1px top highlight, ink 14% ring, two small drops; pressed state `translateY(2px)`; the dot (12px, amber ring 4px at 25%) scales to 0.6 while `aria-pressed="true"` (`transform` transition `var(--duration-fast)` `var(--ease-out)`); `:focus-visible` ring in ink.
- Card paint: paper face, radius 20, the mockup's shadow stack (inset top highlight, `--border-strong` ring at 70%, a soft drop and a contact drop). Keep two thin board layers behind (`translateZ(-1.5px)`, `-3px`) in a paper-darker mix for the tilt; drop `castShadow`, rays, dots, band, sheen and every old class.

`Lanyard.tsx`: same refs and paths; strap edge stroke ink-darker 28, fill ink 24, stitch white at 0.12 opacity, 1.6 wide, dashed `6 5`. Ink is the light `--foreground` on both themes, except on `:global(.dark)` where the fill is `hsl(35 9% 18%)` so it reads on the near-black page (as previewed). The clip is metal: a rounded body (x -16, y -30, 32 x 26, rx 6) with a vertical gradient `#e6e4e0` to `#9c9892` and a 1px white top line, plus a bar through the slot (x -12, y -4, 24 x 8, rx 4) in the same metal. The strap ends at `c.y - 30` (edit `draw()` in the hook).

`StarterPack.module.css`: rewrite for the above, header comment says sizes are card units (256 x 368) and why light tokens are literals. Keep `.root`, `.world`, `.rope`, `.hang` (now 256 x 368, `transform-origin: 128px 17px`), `.ball`, `.tex`, `.shine`, `.srOnly`, the drag cursor rules and the fixed light variables the shine reads.

- [ ] **Step 5: Wire the sim and the component**

`StarterPack.tsx`: drop theme, date and fonts; `const [shipped, setShippedState] = useState(false)`; `onToggle` flips it and calls the hook's `setShipped(next)` and `primeClack()`.

`useStarterPackSim.ts`:
- `HOLE` and the window box come from layout.ts; `const tray = createTray(WINDOW)` replaces `state`; the frame calls `stepTray`.
- `setShipped(open)`: `openTray(tray, defs)` or `closeTray(tray)`; under reduced motion then `settleTray` and `draw()`; else `schedule()`. Expose it through a ref so it is stable and safe before the effect runs (a no-op then).
- `settleNow` calls `settleTray(tray, defs)` instead of the old `createBalls` + steps.
- `draw()`: for every `[data-ball]` element, hide it when its id is not in `tray.balls` (and clear its `drawn` record); show and position the ones that are, with today's skip-unchanged writes.
- `onDown`: return early for `[data-tray-button]` (as `[data-ticket]` today, which goes).

- [ ] **Step 6: Gates**

Run: `npm test && npx tsc --noEmit && npm run lint && ./scripts/verify-simplification.sh`
Expected: all tests pass, tsc clean, lint 0 errors, verify all pass.

- [ ] **Step 7: Look at it (Shashwat)**

Shashwat checks it on `npm run dev` at 1280px and wider, light and dark: the drop-in, the breeze, holding, the button by mouse and by keyboard (no drag or poke on press), open, poke a bubble, close mid-drop, reduced motion. Do not drive a browser for this.

- [ ] **Step 8: Commit**

```bash
git add lib/starter-pack components/starter-pack public/starter-pack
git commit -m "Starter pack: the compact paper badge"
```
(`git add` on those paths records the deletions too; check `git status` shows nothing from `components/gta6`.)

---

### Task 3: Build gate, bundle check and docs

**Files:**
- Modify: `scripts/check-starter-pack-bundle.sh`
- Modify: `CLAUDE.md` (the "Starter pack card" bullet), `data/agent-memory.md` (line "Starter pack card"), `app/page.tsx` comment (card → badge)

- [ ] **Step 1: Update the bundle check's patterns** to strings that exist only in the new chunk: JS `'/starter-pack/logos/|clack\.mp3|mascot\.webp|Show what I shipped'`, CSS `'StarterPack-module__'`. Remove the ones for deleted copy and fonts.

- [ ] **Step 2: Build and check**

Run: `npm run build && ./scripts/check-starter-pack-bundle.sh && ./scripts/check-gta6-bundle.sh`
Expected: build OK; both scripts print their "nothing in the homepage's first load" lines and exit 0.

- [ ] **Step 3: Docs**

`CLAUDE.md`: rewrite the starter pack bullet for the badge: paper ID badge (side strip "offcod8." + count, figure cropped as a cover), geometry in `lib/starter-pack/layout.ts`, light tokens mirrored as literals (test holds them), one tactile toggle that drops the shipped bubbles over the figure and opens the floor to let them out (`lib/starter-pack/tray.ts`), what stays (lanyard, drop-in, breeze, desktop only, mount, bundle check, clack rules, cheap-frame rules that still apply), and what was removed and must not return without asking (blister, pods, ticket and QR, sky theme, marker fonts). Keep the spec link and add the new spec. `data/agent-memory.md`: the badge, his figure, the button that drops the shipped bubbles (same eight names), desktop only; no em-dashes.

- [ ] **Step 4: Gates**

Run: `npm test && npx tsc --noEmit && npm run lint && ./scripts/verify-simplification.sh`
Expected: as Task 2 step 6.

- [ ] **Step 5: Commit**

```bash
git add scripts/check-starter-pack-bundle.sh CLAUDE.md data/agent-memory.md app/page.tsx
git commit -m "Starter pack: badge docs and bundle check"
```
