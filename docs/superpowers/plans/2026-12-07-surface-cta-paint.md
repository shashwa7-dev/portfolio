# Surface CTA Paint Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Repaint `.btn-tactile` and `.chip-tactile` with the `--surface-*` recipe Shashwat picked (column B).

**Architecture:** Only the paint changes. The unlayered "Tactile button" block in `app/globals.css` swaps its fill/bevel/edge variables for `--surface-*` ones and keeps the same `::before` face, states and sizes. `StackIcon` gains a `data-tone` attribute so the tinted pills keep their tint under the unlayered rule.

**Tech Stack:** CSS (oklch `color-mix`), Tailwind 4, React 19.

**Spec:** `docs/superpowers/specs/2026-12-07-surface-cta-paint-design.md` (every value is there; the preview's CSS is `.superpowers/brainstorm/20686-1796647692/content/surface-compare.html`, classes `.B`, `.B.solid`, `.B.icon`, `.pill.B`).

## Global Constraints

- Durations and easings from tokens only (`--duration-fast`, `--ease-out`).
- Stage by name; never stage `components/gta6/track.ts`.
- Gates: `npx tsc --noEmit`, `npm run lint` (0 errors), `./scripts/verify-simplification.sh`, `npm run build`, both bundle checks.

## Review Focus

1. **Dark on `/offcod8`** (`body:has([data-bare])`): the dark surface values must apply there too; the selector in the block mirrors the token selector.
2. **Tinted pills**: backend/testing pills must still read as blue/green; the unlayered rule beats their Tailwind `bg-*`/`border-*`, so the tint must come through `--surface-fill` and the ring.
3. **Icon buttons' ink**: muted at rest, foreground on hover, never the solid button's background ink.
4. **Link buttons**: the global `a:hover { opacity }` override stays.

---

### Task 1: Repaint

**Files:** Modify `app/globals.css` (Tactile button block), `components/common/StackIcon.tsx`, `scripts/verify-simplification.sh`.

- [ ] **Step 1: Failing check.** Add `count C28 "surface paint replaced the tactile bevel" 0 grep -rEoh -- "--tactile-(bevel|drop)" app components` under "Button". Run the script: expect C28 FAIL (got > 0).
- [ ] **Step 2:** Replace the `--tactile-*` root tokens and the `.btn-tactile` paint with the spec's recipe: light `--surface-*` on `.btn-tactile, .chip-tactile`; dark overrides on `:is(.dark, body:has([data-bare])) :is(.btn-tactile, .chip-tactile)`; solid overrides on `.btn-tactile[data-variant="default"]` (light and dark); `secondary`/`outline` set `--surface-fill: hsl(var(--secondary))`; icon sizes (`[data-size^="icon"]`) take muted ink, foreground on hover; face, hover (`filter: brightness(0.985)`, transitioned), press and focus as the spec says.
- [ ] **Step 3:** `.chip-tactile`: gradient background and the recipe's shadows without `shadow-lg`, `--surface-fill: hsl(var(--card))`, `border-color: transparent` (the ring is the edge). `[data-tone="backend"|"testing"]`: `--surface-fill: color-mix(in oklch, hsl(var(--backend|testing)) 10%, hsl(var(--card)))` and `--surface-ring: color-mix(in oklch, hsl(var(--backend|testing)) 30%, transparent)`. `StackIcon` renders `data-tone={tone}` on the pill.
- [ ] **Step 4:** Run gates: C28 PASS, all checks pass, tsc clean, lint 0 errors.
- [ ] **Step 5:** Commit `app/globals.css components/common/StackIcon.tsx scripts/verify-simplification.sh`.

### Task 2: Docs and gates

- [ ] **Step 1:** `CLAUDE.md` tactile bullet and `docs/design-system.md` Button / stack pill entries describe the `--surface-*` recipe instead of fill/bevel/edge.
- [ ] **Step 2:** `npm run build`, both bundle checks, verify script: all exit 0.
- [ ] **Step 3:** Commit docs, spec and this plan.
