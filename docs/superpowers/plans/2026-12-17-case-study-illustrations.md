# Case study illustrations: implementation plan

> **For agentic workers:** executed natively in the session that wrote it (Shashwat: "if it looks okay, just proceed"). Steps use checkboxes.

**Goal:** one isometric figure per ShopOS case study, replacing the boxed diagrams.

**Architecture:** pure TypeScript modules draw each figure as an SVG string on the server. One client component, `StudyFigure`, sets `data-step` on it; CSS moves every part from poses stored on the part itself. No geometry code reaches the browser.

**Tech stack:** Next 16 server components, the anatomy kit (vendored, MIT), CSS modules, vitest.

**Spec:** `docs/superpowers/specs/2026-12-17-case-study-illustrations-design.md`

## Global constraints

- Copy comes word for word from the spec's "Words". No em-dashes, no impact numbers.
- Accent is `--signal` only. No `text-[Npx]`, no literal durations or easings in components.
- At most about 60 KB gzipped added to a story's page; nothing added to the homepage or `/work/shopos`.
- Nothing is committed without asking.

## Review focus

1. JavaScript off or slow: the figure shows its last step, finished, not a blank or a half-open state.
2. Reduced motion: no playing, no transitions; a click still steps.
3. A click while it is playing: stops it and moves on one step, never two.
4. Two clip paths with the same id on one page: ids carry the figure's name.
5. A story whose step count and drawing disagree: a test compares them.

## Task 1: shared pieces and the print bench

**Files:** create `lib/iso/{kit.ts,lathe.mjs,tube.mjs,LICENSE}`, `lib/figures/{pen.ts,printBench.ts,index.ts,figures.test.ts}`, `components/case-study/{StudyFigure.tsx,StudyFigure.module.css}`; modify `lib/caseStudies/{types,stories,markdown}.ts`, `components/case-study/StudyBody.tsx`, `lib/motionVariants.ts`, `app/globals.css`.

**Interfaces:**
- `type TFigure = { name: TFigureName; title: string; steps: string[]; caption: string; alt: string }`, block `{ kind: "figure"; figure: TFigure }`
- `drawFigure(name: TFigureName): string` (an `<svg aria-hidden>`), `figureSteps(name): number`
- `pen(P, steps)` helpers: `pose(offsets: ([x,y,z] | null)[], body)`, `show(steps: number[], body)`, `lit(steps: number[], body)`

- [ ] Tests: every figure's step count equals `figureSteps`; its markup has no `NaN`, no duplicate ids, no literal hex colours; markdown prints title, steps, caption
- [ ] Implement, then check in both themes, at 390px, at 4x, and with the kit's line check

## Task 2: marble run, then one card
## Task 3: press, then inspection line

Same files per figure: `lib/figures/<name>.ts` plus its block in `stories.ts`. Same checks.

## Task 4: clean up

- [ ] Remove the `diagram` block, its rendering, its markdown and `TSide`
- [ ] Test: every story has exactly one figure
- [ ] Update `docs/design-system.md`, `CLAUDE.md`, the handoff
- [ ] lint, test, build, `scripts/verify-simplification.sh`; measure page weight

## Task 5: homepage (asked for on 2026-12-17)

- [ ] Title becomes "Frontend / Design Engineer" wherever the site states it, `data/agent-memory.md` included
- [ ] Hero photo cropped so his face is easier to see, on desktop and phone
