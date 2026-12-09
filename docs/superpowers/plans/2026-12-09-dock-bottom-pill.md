# Dock Bottom Pill Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the notch dock with a compact, fully rounded pill floating at the bottom centre on every screen, over a soft progressive blur.

**Architecture:** The dock keeps its markup and behaviour in `components/Navbar.tsx` and its unlayered "Dock" block in `app/globals.css` (from about line 705). The notch's SVG side layers and the 1280px left-edge rules are deleted; the bar becomes the pill; a blur band is added inside `.dock-wrap`. A verify check keeps the notch from coming back.

**Tech Stack:** Next.js 16, React 19, Tailwind 4 (configured from `tailwind.config.ts`), plain CSS in `app/globals.css`, Phosphor icons.

**Spec:** `docs/superpowers/specs/2026-12-09-dock-bottom-pill-design.md` (read it first, including its "Builder check" notes).

## Global Constraints

- The Dock CSS stays outside every `@layer`; show/hide inside the dock uses the block's media queries, never Tailwind's `md:hidden` (and never the no-op `-md:`).
- Colours stay the dock's fixed tokens (`--dock-outer`, `--dock-inner`, `--dock-edge`, `--dock-on`, `--dock-hover`, `--dock-text`, `--dock-text-strong`, `--dock-ring`); the dock is dark in every theme.
- Motion only through existing tokens (`--duration-*`, `--ease-*`, mirrored in `lib/motionVariants.ts`); the dock-morph tokens stay.
- Pill: `border-radius: 9999px`; buttons 28px round (32px on `(pointer: coarse)`), icons 16px, bar `padding: 4px`, `gap: 2px`, separator 14px, ring `0 0 0 1px var(--dock-edge), 0 0 0 3px var(--dock-outer), 0 10px 24px -6px rgb(0 0 0 / .35)` over `border: 1px solid transparent`; `bottom: calc(20px + env(safe-area-inset-bottom))` from 768px, `16px + inset` below; centred.
- Blur band: inside `.dock-wrap`, fixed, full width, `pointer-events: none`, below the pill and below z-index 40 neighbours; height 96px (88px under 768px); six `backdrop-filter` layers at 0.25 / 0.5 / 1 / 2 / 4 / 8px with masks stepping by 12.5% (three layers, the strongest three, under `(max-width: 767px), (hover: none)`); a final gradient to `hsl(var(--background) / .6)`; gradient only under `(prefers-reduced-transparency: reduce)` and `@supports not (backdrop-filter: blur(1px))`. Tokens `--dock-blur-h`, `--dock-blur-max` beside the colour tokens.
- No em-dashes in any copy or comment shipped to users. Stage files by name. `components/ChatBot.tsx` and `app/offcod8/page.tsx` carry unrelated uncommitted changes: never stage them.
- Gates after every task: `npx tsc --noEmit`, `npm run lint` (0 errors), `bash scripts/verify-simplification.sh` (exit 0); after the last: `npm run build`, `npm test`, `bash scripts/check-gta6-bundle.sh`, `bash scripts/check-starter-pack-bundle.sh`. No browser checks by Claude: Shashwat looks on `npm run dev` (port 3001).

## Review Focus

- **Keyboard only:** Tab into the pill reveals X / GitHub / Email (`:focus-within`), every control shows a focus ring, Escape closes the drawer.
- **Touch tablet at 1280px+ (`(hover: none)`):** gets the chevron drawer, not a hover reveal it can never trigger.
- **A blog post with headings on a phone:** the dock morphs into the chapter bar inside the pill shape, and a hard load plays no animation.
- **No JavaScript:** `body:has(.no-script)` keeps the full dock.
- **The last line of every route** scrolls clear of the pill at every width (Footer, `/cv`, a blog post end, `/coffee`, an org page, a book page).

---

### Task 1: Verify check first, then the pill shape

**Files:** `scripts/verify-simplification.sh`, `components/Navbar.tsx`, `app/globals.css` (Dock block)

- [ ] **Step 1: Add verify check C30** after C29: `count C30 "the notch dock is gone" 0 grep -rEoh "dock-layer|dock-edge" --include=*.tsx --include=*.ts --include=*.css app components lib`, with a one-line comment ("the site nav is a pill; the notch's side layers and slanted edge fills stay out").
- [ ] **Step 2:** `bash scripts/verify-simplification.sh` → FAIL on C30 (the classes exist today).
- [ ] **Step 3: Navbar.tsx:** delete the notch layer markup (`.dock-layer`, outer and inner strips and their SVG sides) and the `dock-edge` class on the first and last buttons; `tipSide` is `"top"` at every width.
- [ ] **Step 4: globals.css:** delete `.dock-layer*`, `.dock-edge*` and every rule that exists only for the slanted sides; make `.dock` / `.dock-bar` the pill per the Global Constraints (radius, ring, padding, gap, compact buttons, round fills, separator); place `.dock-wrap` at the bottom centre with the safe-area offsets; delete the `@media (min-width: 1280px)` rules that move it to the left edge or turn it vertical.
- [ ] **Step 5:** gates → verify exit 0 (C30 passes), tsc and lint clean.
- [ ] **Step 6: Commit** `scripts/verify-simplification.sh components/Navbar.tsx app/globals.css`: "Dock: a compact pill at the bottom, the notch removed".

### Task 2: Reveal, drawer and chapter bar in the pill

**Files:** `app/globals.css` (Dock block), `components/Navbar.tsx` if markup needs it, `components/common/MobileChapters.tsx` only if its overlay geometry assumed the notch

- [ ] **Step 1:** Hover reveal (`.dock-more`) widens the pill horizontally at every width under `(hover: hover) and (pointer: fine)` and on `.dock:focus-within`; its stagger and blur-in tokens unchanged.
- [ ] **Step 2:** The chevron drawer applies under `(max-width: 767px), (hover: none)` at every width (including 1280px+ touch), rising from the pill; delete the `(min-width: 1280px) and (hover: none)` upright-drawer rules that served the left dock.
- [ ] **Step 3:** The chapter-bar morph (`body:has(.chapter-dock):not(:has(.no-script))`, below 1280px) keeps its width transition inside the pill radius; `MobileChapters`' server-rendered button still lands on `.dock-chapter-space`.
- [ ] **Step 4:** gates; curl `http://localhost:3001/blogs/<a post with headings>` and `/` and check the dock markup carries `.dock-more`, `.dock-drawer`, `.chapter-dock` as before.
- [ ] **Step 5: Commit** "Dock: hover reveal, drawer and chapter bar inside the pill".

### Task 3: Soft progressive blur band

**Files:** `components/Navbar.tsx`, `app/globals.css` (Dock block)

- [ ] **Step 1:** Navbar renders `<div className="dock-blur" aria-hidden>` with six `<span>` layers inside `.dock-wrap`, before the pill.
- [ ] **Step 2:** CSS per the Global Constraints: the band, the six layers (`backdrop-filter` plus `-webkit-` prefix, `mask-image` plus `-webkit-`), the phone/touch three-layer rule (hide the three weakest), the reduced-transparency and `@supports not` fallbacks, and the two tokens.
- [ ] **Step 3:** gates; `grep -c "dock-blur" app/globals.css` > 0; curl `/` shows `class="dock-blur"` inside the dock wrapper.
- [ ] **Step 4: Commit** "Dock: soft progressive blur behind the pill".

### Task 4: Clearance, docs, full gates, handoff

**Files:** `components/Footer.tsx`, any route whose last content sits under the pill, `CLAUDE.md`, `docs/design-system.md`, `docs/HANDOFF.md`

- [ ] **Step 1:** Footer: replace `pb-16 xl:pb-0` with clearance at every width (pill 36px + ring + 20px offset + margin, about `pb-24`), and fix its comment about the left dock. Check the other routes' last content against the same clearance and adjust only those that need it.
- [ ] **Step 2:** CLAUDE.md's Navbar paragraph: "a compact dark pill floating at the bottom centre on every screen, over a soft progressive blur (`.dock-blur`)"; drop "on the left edge from 1280px" and the upright-drawer mention; keep the morph, drawer, no-JS and unlayered-CSS facts. `docs/design-system.md` likewise if it describes the dock.
- [ ] **Step 3: Full gates:** `npm run build && npm test && npm run lint && bash scripts/verify-simplification.sh && bash scripts/check-gta6-bundle.sh && bash scripts/check-starter-pack-bundle.sh` → all pass.
- [ ] **Step 4:** HANDOFF section with commits, gate results, and what Shashwat should look at: homepage, a blog post with headings on a phone width, `/cv`, light and dark, a touch tablet if possible, keyboard Tab through the pill.
- [ ] **Step 5: Commit** "Dock: clearance at every width, docs".
