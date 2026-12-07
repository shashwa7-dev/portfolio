# Badge holographic glass strip Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Remove the homepage's background brand mark, run the badge's figure across the whole card, and turn the badge's side strip into frosted holographic glass with the etched dot mark, its foil sliding with the swing and tilt.

**Architecture:** Geometry and the angle-to-offset mapping are pure and tested (`lib/starter-pack/holo.ts`, `lib/starter-pack/layout.ts`, `lib/brandBitmap.ts`). The face is static markup and CSS in `components/starter-pack/` (literal colours, as the badge stays paper). The existing rAF loop in `useStarterPackSim.ts` writes one transform per foil layer and one for the glint, skipping writes when nothing moved. The blurred figure is a committed webp made by a one-off `sharp` script.

**Tech Stack:** Next.js 16, React 19, TypeScript, CSS modules, vitest, sharp.

**Spec:** `docs/superpowers/specs/2026-12-07-badge-holo-glass-design.md`. The chosen look is the mockup `.superpowers/brainstorm/27475-1796650374/content/badge-holo-v2.html`, "strong", without `.lines`. The mockup is drawn at **half** the card's units: double every length taken from it.

## Global Constraints

- Branch `compact-badge`. Stage files by name; `components/gta6/track.ts` has an unrelated change that must never be staged.
- No em-dashes in any copy or comment that ships.
- No live `filter: blur`, no `backdrop-filter`, no CSS variable on the card changed per frame. Per-frame writes are `transform` on the foil, mark-foil and glint elements only.
- Badge colours are literals in `StarterPack.module.css` (it stays paper on the dark page). The only live token stays `.hole`'s `--background`.
- Foil hues, verbatim: `#a7b6f4` `#c4a9f3` `#f2a7e3` `#f6eea4` `#bdf1ac` `#92ecd9` `#9ccaf5`. Mark (deeper) hues: `#5b6fe0` `#8a5fe0` `#d94fbf` `#cdb22a` `#4fbf6f` `#1fb8a8` `#3f97e0`.
- Under reduced motion the foil sits still at offset 0.
- No change to the bubbles, button, strap or physics.
- Gates before a task is done: `npm test`, `npx tsc --noEmit`, `npm run lint` (0 errors; 18 old warnings are fine), `./scripts/verify-simplification.sh`. Task 4 also: `npm run build`, then `./scripts/check-starter-pack-bundle.sh` and `./scripts/check-gta6-bundle.sh`.
- No browser checks by the agent: Shashwat looks himself.

## Review Focus

1. **Hard drag plus full tilt.** A swing near ±1 rad with the mouse in a corner must never slide the foil past its own edge (a bare strip would flash). `foilShift` clamps; Task 2 tests that the shifted layer still covers the strip and the mark at the extremes.
2. **`mascot.webp` replaced, frost not re-rendered.** The blurred copy would no longer line up with the sharp figure. Task 3 tests the frost's aspect against the mascot's (within 1%), so a changed figure fails `npm test` until `npm run badge:frost` is run.
3. **Dark theme.** The strip must look the same on the dark page: the foil, tint, glint and edge are literals, never tokens. Task 3 tests the module CSS holds all fourteen hues literally and that no `var(--` appears inside the foil rules.
4. **Reduced motion and mouse leaving.** The foil returns to offset 0 when the pointer leaves, and never moves under reduced motion. Task 2 tests `foilShift(0, 0, 0)` is all zeros; Task 4's hook resets the tilt in `onTiltEnd` and `onTilt` already bails under reduced motion.
5. **GTA mode on after the removal.** Nothing may still name the backdrop. Task 1 adds verify check C29, seen failing before the deletion.

---

### Task 1: Remove the background brand mark

**Files:**
- Delete: `components/common/BrandBackdrop.tsx`, `components/common/BrandBackdropFill.tsx`
- Move: `components/common/brandBitmap.ts` to `lib/brandBitmap.ts` (`git mv`; its only consumer from now on is the badge, and `lib/` is where vitest looks)
- Create: `lib/brandBitmap.test.ts`
- Modify: `app/page.tsx` (import and `<BrandBackdrop />`), `app/globals.css` (the two backdrop blocks near line 247 to 268, the three `--duration-backdrop-*` tokens near line 441, `@keyframes brand-backdrop-in` near line 757), `components/gta6/modStyles.ts` (the `:is(.brand-backdrop, …)` rule and the two doc-comment lines about it), `CLAUDE.md` (delete the whole "Background brand mark" bullet), `scripts/verify-simplification.sh` (C29)
- Housekeeping parked from the last plan: `lib/starter-pack/lanyard.test.ts:12` comment, and "card" to "badge" in the prose comments of `lib/starter-pack/bubbles.ts` (comments only, no identifiers)

**Interfaces:**
- Produces: `lib/brandBitmap.ts` exports `BRAND_SIZE: number` (31), `dotsPath(kind: "#" | "."): string` (the `diagonal` parameter and `BRAND_BOX_CLASS` are removed: only the backdrop used them), and `markMaskUrl(): string`, a CSS `url("data:image/svg+xml,…")` of the lit dots only, each a zero-length path `M{c+.5} {r+.5}h0`, `stroke='black' stroke-width='.95' stroke-linecap='round'`, `viewBox='0 0 31 31'`, encoded with `encodeURIComponent`.

- [ ] **Step 1: Add C29 to `scripts/verify-simplification.sh`, after C28, in the file's own style**

```bash
# C29: the homepage's background brand mark is gone; the badge carries the brand.
absent C29 "BrandBackdrop gone"          components/common/BrandBackdrop.tsx
absent C29 "BrandBackdropFill gone"      components/common/BrandBackdropFill.tsx
count C29 "no backdrop references"       0 grep -rEoh "BrandBackdrop|brand-backdrop|--duration-backdrop" --include=*.tsx --include=*.ts --include=*.css app components lib
```

- [ ] **Step 2: Run `./scripts/verify-simplification.sh`.** Expected: the three C29 lines FAIL, everything else passes.

- [ ] **Step 3: Write `lib/brandBitmap.test.ts`** (after the `git mv`, so it fails on the missing export)

```ts
import { describe, expect, it } from "vitest";
import { BRAND_SIZE, dotsPath, markMaskUrl } from "./brandBitmap";

const dots = (d: string) => d.split("M").length - 1;

describe("brand bitmap", () => {
  it("is a 31 x 31 grid with 212 lit and 725 unlit dots", () => {
    expect(BRAND_SIZE).toBe(31);
    expect(dots(dotsPath("#"))).toBe(212);
    expect(dots(dotsPath("."))).toBe(725);
  });

  it("builds the mark's mask from the lit dots only", () => {
    const url = markMaskUrl();
    expect(url.startsWith('url("data:image/svg+xml,')).toBe(true);
    const svg = decodeURIComponent(url.slice('url("data:image/svg+xml,'.length, -2));
    expect(svg).toContain("viewBox='0 0 31 31'");
    expect(svg).toContain("stroke-linecap='round'");
    expect(dots(svg.match(/d='([^']*)'/)![1])).toBe(212);
  });
});
```

- [ ] **Step 4: Run `npx vitest run lib/brandBitmap.test.ts`.** Expected: FAIL, `markMaskUrl` is not exported.

- [ ] **Step 5: Trim `lib/brandBitmap.ts` to the interface above and add `markMaskUrl`.** Update its header comment: it now feeds the badge's dot mark.

- [ ] **Step 6: Delete the two components and every backdrop line listed under Files.** `app/page.tsx` keeps the rest of its markup unchanged.

- [ ] **Step 7: Fix the two parked comments.** `lanyard.test.ts:12` reads: `// The opening swing dies out within 2400 steps, about 20 s at 120 Hz.` In `bubbles.ts`, say "badge" where the prose means the badge.

- [ ] **Step 8: Run the gates.** `npm test`, `npx tsc --noEmit`, `npm run lint`, `./scripts/verify-simplification.sh`. Expected: all pass, C29 now PASS.

- [ ] **Step 9: Commit**

```bash
git add -A components/common/BrandBackdrop.tsx components/common/BrandBackdropFill.tsx components/common/brandBitmap.ts lib/brandBitmap.ts lib/brandBitmap.test.ts app/page.tsx app/globals.css components/gta6/modStyles.ts CLAUDE.md scripts/verify-simplification.sh lib/starter-pack/lanyard.test.ts lib/starter-pack/bubbles.ts
git commit -m "Remove the background brand mark; the bitmap moves to lib for the badge"
```

---

### Task 2: The foil's geometry and motion mapping (pure)

**Files:**
- Create: `lib/starter-pack/holo.ts`, `lib/starter-pack/holo.test.ts`
- Modify: `lib/starter-pack/layout.ts`, `lib/starter-pack/layout.test.ts`

**Interfaces:**
- Consumes: `CARD` from `layout.ts`.
- Produces, in `layout.ts`: `FIGURE: { x: number; w: number; h: number }`, the figure's box in card units. `h = CARD.h * 1.75` (644), `w = h * 262 / 829` (the mascot's aspect, about 203.5), `x = (CARD.w - w) * 0.58` (about 30.4: centred a little right, as the mockup's `58%`). Both the sharp figure and the frost use this box, so they line up by construction.
- Produces, in `holo.ts` (all card units, strip coordinates, the strip's top left being the card's top left):
  - `FOIL_LAYER = { x: -300, y: -300, w: 660, h: 968 } as const`: the oversized foil, its centre on the strip's centre (30, 184).
  - `FOIL_REACH = 300`, `GLINT_REACH = 60`.
  - `GLINT_LAYER = { x: -60, w: 180 } as const` (the mockup's `left: -100%; width: 300%` of the 60-unit strip).
  - `MARK = { x: 10, y: 30, size: 40 } as const`: the dot mark, centred on the strip.
  - `type FoilShift = { x: number; y: number; glint: number }`
  - `foilShift(swing: number, tiltX: number, tiltY: number): FoilShift`. `swing` is the card's angle in radians (`cardPose(...).angle`); `tiltX`, `tiltY` are the pointer's offsets from the badge box's centre, -0.5 to 0.5 (what `onTilt` already computes). The view angle `a = swing * 2.2 + tiltX * 1.6 + tiltY * 0.6`; then `x = a * 240`, `y = a * 120 + tiltY * 80`, `glint = a * 80` (the mockup's mapping, doubled), each clamped to `±FOIL_REACH`, `±FOIL_REACH`, `±GLINT_REACH`.
  - `foilMoved(prev: FoilShift, next: FoilShift): boolean`: true when any of the three differs by 0.05 or more.

- [ ] **Step 1: Write `lib/starter-pack/holo.test.ts`**

```ts
import { describe, expect, it } from "vitest";
import { CARD } from "./layout";
import { FOIL_LAYER, FOIL_REACH, GLINT_REACH, MARK, foilMoved, foilShift } from "./holo";

const covers = (s: { x: number; y: number }, r: { x: number; y: number; w: number; h: number }) =>
  FOIL_LAYER.x + s.x <= r.x &&
  FOIL_LAYER.y + s.y <= r.y &&
  FOIL_LAYER.x + FOIL_LAYER.w + s.x >= r.x + r.w &&
  FOIL_LAYER.y + FOIL_LAYER.h + s.y >= r.y + r.h;

describe("holo foil", () => {
  it("sits centred on the strip at rest", () => {
    expect(foilShift(0, 0, 0)).toEqual({ x: 0, y: 0, glint: 0 });
    expect(FOIL_LAYER.x + FOIL_LAYER.w / 2).toBe(CARD.strip / 2);
    expect(FOIL_LAYER.y + FOIL_LAYER.h / 2).toBe(CARD.h / 2);
  });

  it("slides with the swing, the glint at a third of the rate", () => {
    const s = foilShift(0.1, 0, 0);
    expect(s.x).toBeCloseTo(52.8);
    expect(s.y).toBeCloseTo(26.4);
    expect(s.glint).toBeCloseTo(17.6);
    expect(foilShift(-0.1, 0, 0).x).toBeCloseTo(-52.8);
  });

  it("slides with the mouse tilt", () => {
    expect(foilShift(0, 0.25, 0).x).toBeCloseTo(96);
    expect(foilShift(0, 0, 0.5)).toMatchObject({ x: expect.closeTo(72), y: expect.closeTo(76) });
  });

  it("never runs off the strip or the mark, however hard it is swung", () => {
    for (const sign of [1, -1]) {
      const s = foilShift(sign * 3, sign * 0.5, sign * 0.5);
      expect(Math.abs(s.x)).toBe(FOIL_REACH);
      expect(Math.abs(s.y)).toBe(FOIL_REACH);
      expect(Math.abs(s.glint)).toBe(GLINT_REACH);
      expect(covers(s, { x: 0, y: 0, w: CARD.strip, h: CARD.h })).toBe(true);
      expect(covers(s, { x: MARK.x, y: MARK.y, w: MARK.size, h: MARK.size })).toBe(true);
    }
  });

  it("centres the mark on the strip", () => {
    expect(MARK.x * 2 + MARK.size).toBe(CARD.strip);
  });

  it("reports a move only past 0.05 units", () => {
    const a = { x: 10, y: 10, glint: 3 };
    expect(foilMoved(a, { x: 10.04, y: 10, glint: 3 })).toBe(false);
    expect(foilMoved(a, { x: 10, y: 10, glint: 3.05 })).toBe(true);
  });
});
```

Add to `lib/starter-pack/layout.test.ts`:

```ts
it("places the figure across the card, under the strip, at the mascot's aspect", () => {
  expect(FIGURE.h).toBeCloseTo(CARD.h * 1.75);
  expect(FIGURE.w / FIGURE.h).toBeCloseTo(262 / 829);
  expect(FIGURE.x).toBeGreaterThan(0);
  expect(FIGURE.x).toBeLessThan(CARD.strip);
  expect(FIGURE.x + FIGURE.w).toBeLessThanOrEqual(CARD.w);
});
```

- [ ] **Step 2: Run `npx vitest run lib/starter-pack/holo.test.ts lib/starter-pack/layout.test.ts`.** Expected: FAIL, the module and `FIGURE` do not exist.

- [ ] **Step 3: Add `FIGURE` to `layout.ts` and write `holo.ts`** to the interfaces above, with a header comment pointing at the spec. Pure: no DOM, no allocation in `foilMoved`.

- [ ] **Step 4: Run the same command.** Expected: PASS. Then `npm test` and `npx tsc --noEmit`.

- [ ] **Step 5: Commit**

```bash
git add lib/starter-pack/holo.ts lib/starter-pack/holo.test.ts lib/starter-pack/layout.ts lib/starter-pack/layout.test.ts
git commit -m "Starter pack: the holo foil's geometry and its angle mapping"
```

---

### Task 3: The face: full-card figure, frosted strip, foil and dot mark (static)

**Files:**
- Create: `scripts/render-mascot-frost.mjs`, `public/starter-pack/mascot-frost.webp` (its output, committed)
- Modify: `package.json` (script `"badge:frost": "node scripts/render-mascot-frost.mjs"`), `lib/starter-pack/config.ts` (`mascot.frost: "/starter-pack/mascot-frost.webp"` and the type), `lib/starter-pack/config.test.ts`, `components/starter-pack/Card.tsx`, `components/starter-pack/StarterPack.module.css`, `scripts/check-starter-pack-bundle.sh` (add `mascot-frost\.webp` to `pattern`)

**Interfaces:**
- Consumes: `FIGURE`, `CARD` (layout.ts); `FOIL_LAYER`, `GLINT_LAYER`, `MARK` (holo.ts); `dotsPath`, `markMaskUrl` (lib/brandBitmap.ts).
- Produces for Task 4: every element the loop moves carries a data attribute: the main foil and the mark's foil `data-foil`, the glint `data-glint`. Both foils sit at the same strip coordinates, so one transform string serves both.

The script: read `public/starter-pack/mascot.webp`; `resize({ height: 415 })` (half size is plenty once blurred); `blur(6.5)` (the mockup's 5 CSS px at the badge's size, in source pixels, halved); `modulate({ saturation: 1.3 })`; `webp({ quality: 70 })`; write `public/starter-pack/mascot-frost.webp`. Header comment: re-run with `npm run badge:frost` whenever `mascot.webp` changes.

The face, back to front. Everything is in card units; lengths from the mockup are doubled.

| Layer | What |
|---|---|
| `.figureLayer` | New, `inset: 0`, `overflow: hidden`, `border-radius: 20px`, `background: var(--window)`, z 1. Holds the sharp `<img>` (moved out of `.win`), placed with inline `left/width/height` from `FIGURE`, `top: 0`. The old `.figure` rule's `left: 50%`/`translateX(-50%)`/`175%` go. |
| `.strip` | z 2, `overflow: hidden`, `border-radius: 20px 0 0 20px`. The old `border-right` is replaced by the edge: `border-right: 1px solid #ffffffb0; box-shadow: 1px 0 0 color-mix(in oklch, var(--ink) 10%, transparent)`. Children in this order: |
| `.frost` | An `<img>` of `mascot.frost`, `alt=""`, at the same inline `FIGURE` box (the strip's origin is the card's), over `background: var(--window)` on the strip. |
| `.tint` | `linear-gradient(180deg, #ffffff70, #ffffff40 60%, #ffffff60)` |
| `.foil` | `data-foil`, inline box from `FOIL_LAYER`, `opacity: 0.82`, normal blending, `will-change: transform`, `pointer-events: none`. Background: the mockup's `.holo` stack verbatim (the two radial blooms `#f7a6e6`, `#fff4a6c0`, then the 13-stop `conic-gradient(from 210deg at 50% 50%, …)`). |
| `.glint` | `data-glint`, inline `left`/`width` from `GLINT_LAYER`, full height, `linear-gradient(100deg, #ffffff00 30%, #ffffffa0 48%, #ffffff00 62%)`, `mix-blend-mode: soft-light`, `will-change: transform`. |
| `.type` | The existing column, `padding-top` inline `MARK.y`. First child replaces `.dot`: a `.mark` box `MARK.size` square, `position: relative`, holding (a) an `aria-hidden` SVG `viewBox="0 0 31 31"`, path `dotsPath(".")`, `stroke="currentColor"`, `strokeOpacity={0.1}`, `strokeWidth={0.8}`, round caps; (b) `.markFoil`, `inset: 0`, `overflow: hidden`, `mask` and `-webkit-mask` `markMaskUrl()` at `center / 100% 100%` (inline style; build the URL once at module level), holding `.foilDeep`, a `data-foil` layer at `left: FOIL_LAYER.x - MARK.x`, `top: FOIL_LAYER.y - MARK.y`, `FOIL_LAYER` size, with the deep conic: the same 13 stops and angles as the main conic, each hue swapped for its deep partner (`#a7b6f4`→`#5b6fe0`, `#c4a9f3`→`#8a5fe0`, `#f2a7e3`→`#d94fbf`, `#f6eea4`→`#cdb22a`, `#bdf1ac`→`#4fbf6f`, `#92ecd9`→`#1fb8a8`, `#9ccaf5`→`#3f97e0`), no blooms, opacity 1. "offcod8." and the count follow, unchanged. |
| `.win` | z 3, unchanged box, but `background: transparent` and no figure. Bubbles and button unchanged. |
| `.hole` | z 4, unchanged. |

Delete the `.dot` rule. `--amber` stays (the name's dot and the button use it).

- [ ] **Step 1: Write the failing tests in `lib/starter-pack/config.test.ts`**

`"points at assets that exist"` gains `starterPack.mascot.frost` in its list. Then:

```ts
it("keeps the frost in step with the mascot (re-run npm run badge:frost)", async () => {
  const sharp = (await import("sharp")).default;
  const m = await sharp(join("public", starterPack.mascot.src)).metadata();
  const f = await sharp(join("public", starterPack.mascot.frost)).metadata();
  expect(m.width! / m.height!).toBeCloseTo(starterPack.mascot.width / starterPack.mascot.height, 2);
  expect(Math.abs(f.width! / f.height! / (m.width! / m.height!) - 1)).toBeLessThan(0.01);
});

it("paints the foil and the mark in literal hues, never site tokens", () => {
  const mod = readFileSync(join("components", "starter-pack", "StarterPack.module.css"), "utf8").toLowerCase();
  const hues = [
    "#a7b6f4", "#c4a9f3", "#f2a7e3", "#f6eea4", "#bdf1ac", "#92ecd9", "#9ccaf5",
    "#5b6fe0", "#8a5fe0", "#d94fbf", "#cdb22a", "#4fbf6f", "#1fb8a8", "#3f97e0",
  ];
  for (const h of hues) expect(mod, h).toContain(h);
  for (const rule of ["foil", "foilDeep", "markFoil", "tint", "glint"]) {
    const body = mod.match(new RegExp(`\\.${rule.toLowerCase()}\\s*\\{([^}]*)\\}`));
    expect(body, rule).not.toBeNull();
    expect(body![1], rule).not.toContain("var(--");
  }
});
```

(The file and the class names are lowercased before matching. Give `.foil`, `.foilDeep`, `.markFoil`, `.tint` and `.glint` each one flat rule.)

- [ ] **Step 2: Run `npx vitest run lib/starter-pack/config.test.ts`.** Expected: FAIL (no `frost` field, no file, hues missing).

- [ ] **Step 3: Write the script, add the npm script, run `npm run badge:frost`.** Expected: `public/starter-pack/mascot-frost.webp` exists, well under 20 KB.

- [ ] **Step 4: Add `frost` to the config and build the face** in `Card.tsx` and the CSS module, per the table. Update `Card.tsx`'s doc comment (the figure runs the whole card; the strip is frosted holographic glass). Add `mascot-frost\.webp` to the bundle check's `pattern`.

- [ ] **Step 5: Run the gates.** `npm test`, `npx tsc --noEmit`, `npm run lint`, `./scripts/verify-simplification.sh`. Expected: all pass.

- [ ] **Step 6: Commit**

```bash
git add scripts/render-mascot-frost.mjs public/starter-pack/mascot-frost.webp package.json lib/starter-pack/config.ts lib/starter-pack/config.test.ts components/starter-pack/Card.tsx components/starter-pack/StarterPack.module.css scripts/check-starter-pack-bundle.sh
git commit -m "Starter pack: frosted holo strip, full-card figure and the dot mark"
```

---

### Task 4: The foil follows the swing and tilt; docs; build

**Files:**
- Modify: `components/starter-pack/useStarterPackSim.ts`, `CLAUDE.md` (the "Starter pack badge" bullet), `docs/HANDOFF.md`

**Interfaces:**
- Consumes: `foilShift`, `foilMoved`, `type FoilShift` (holo.ts); the `[data-foil]` and `[data-glint]` elements from Task 3, found under `tiltEl` with `querySelectorAll` once when the effect starts, as the bubbles are.

The hook's changes, all inside the existing effect:
- Two closure numbers, `tiltX` and `tiltY` (start 0). `onTilt` stores the `x` and `y` it already computes; `onTiltEnd` sets both back to 0. Neither writes the foil: the next frame does.
- In `draw()`, after the card's transform: `const s = foilShift(angle, tiltX, tiltY)`; if `foilMoved(lastFoil, s)`, write `translate3d(${s.x}px, ${s.y}px, 0)` to every foil and `translate3d(${s.glint}px, 0, 0)` to the glint, then copy the three numbers into the one `lastFoil` record (start it at `NaN`s so the first draw always writes; no allocation per frame beyond `foilShift`'s return, or make `foilShift` fill a passed record if you prefer, and say so in its doc comment).
- Reduced motion needs nothing new: `settleNow` hangs the card at angle 0, `onTilt` bails, so the foil is written once at 0 and stays.

- [ ] **Step 1: Make the hook changes above.**

- [ ] **Step 2: Update the CLAUDE.md "Starter pack badge" bullet** in place, keeping its length about the same: the figure runs the whole card; the side strip is frosted glass (a pre-blurred `mascot-frost.webp`, re-made by `npm run badge:frost` whenever `mascot.webp` changes; `config.test.ts` fails if they drift) with a holographic foil and the etched dot mark from `lib/brandBitmap.ts`; geometry and the angle-to-offset mapping in `lib/starter-pack/holo.ts`; the loop moves the foil by transform only, skipping unchanged writes. Point at this spec next to the compact-badge one.

- [ ] **Step 3: Run every gate.** `npm test`, `npx tsc --noEmit`, `npm run lint`, `./scripts/verify-simplification.sh`, `npm run build`, `./scripts/check-starter-pack-bundle.sh`, `./scripts/check-gta6-bundle.sh`. Expected: all pass; the badge check prints "nothing in the homepage's first load". Then confirm the check is not vacuous: `grep -l "mascot-frost.webp" .next/static/chunks/*.js` finds the badge's lazy chunk.

- [ ] **Step 4: Update `docs/HANDOFF.md`**: this plan done, how each gate was verified, the hand checks for Shashwat (at 1280px+, light and dark: the face clears the strip; the frost lines up with the sharp figure at the strip's edge; foil colour and strength; the sweep while it swings, when dragged hard, and under the mouse; the mark reads as etched; reduced motion keeps it still; the homepage header without the background mark; GTA mode still fine).

- [ ] **Step 5: Commit**

```bash
git add components/starter-pack/useStarterPackSim.ts CLAUDE.md docs/HANDOFF.md docs/superpowers/plans/2026-12-07-badge-holo-glass.md
git commit -m "Starter pack: the foil slides with the swing and tilt; docs"
```
