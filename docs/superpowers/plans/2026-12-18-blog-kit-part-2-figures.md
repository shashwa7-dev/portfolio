# Blog Kit, Part 2 (Figures and Media) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A post can hold a numbered, captioned figure (`Flow`, `Sequence`, `Grid`, `Bars`, or hand SVG in `Figure`) and numbered media (`Still`, `Loop`, `Demo`), each a few lines of MDX, drawn in site tokens with a wide and a phone layout and a one-time draw-in.

**Architecture:** Each figure kind is a pure layout function in `lib/blog/figures/` that turns plain data into a list of marks (lines, arrowheads, rects, text) on a fixed canvas, once for `wide` and once for `narrow`. One server renderer (`FigureSvg`) turns marks into SVG; one small client wrapper (`DrawIn`) plays the draw-in once. MDX authors write a figure as a parent tag with child "part" tags carrying string attributes (`<Flow><Step label="..." /></Flow>`); the parent reads its children's props, validates them and throws a build error naming the figure on bad input. Media reuse the case studies' video helpers, moved to `components/media/`.

**Tech Stack:** Next.js 16 App Router, React 19 server components, `next-mdx-remote` v6 (`blockJS` left at its default `true`), `next/image`, Tailwind 4, vitest (node env, `lib/**/*.test.ts`, components rendered with `renderToStaticMarkup` as `lib/caseStudies/video.test.ts` does).

**Spec:** `docs/superpowers/specs/2026-12-18-blog-kit-design.md`, sections 3 (Figures), 6 (Demos and media), 7 (Icons). Read with `docs/blog-kit-handoff.md` and `docs/design-system.md` "Blog posts".

## Global Constraints

- Colours from site tokens only: lines and text `--foreground` (lifelines and unlit cells at 25%, secondary text 62%, labels 50%), box fill `--elevated`, the accent `--signal`. No literal colour in any component, layout or post.
- Exactly one accent idea per figure: at most one part may carry `accent` (in `Grid` the highlighted subset is the accent).
- Figure text is IBM Plex Mono (advance width exactly 0.6em, which the layouts use to measure and wrap), never below 11px at the smallest rendered width. Captions DM Sans `text-sm` muted, starting with a mono "Figure N:" / "Video N:" / "Image N:".
- Sizes from the Tailwind scale only; no `text-[Npx]`. Motion values only from named tokens in `lib/motionVariants.ts` mirrored in `app/globals.css`; no literal durations or easings in components.
- Reduced motion and no JavaScript show the finished figure. The draw-in plays once, never on every scroll.
- Diagrams carry words only, no icons. UI icons inside a post: `@phosphor-icons/react/ssr`, regular weight unless the existing helper says otherwise.
- GIFs stay GIFs (`unoptimized` on `next/image`).
- Every new CSS rule sits under `.post-prose`. Case-study figures (`FigureFrame`, `LoopFigure`, `ChoiceFigure`) keep their behaviour and look.
- No em-dashes in any copy or caption. Emphasis is `<strong>`.
- Done means `npm test`, `npm run lint`, `bash scripts/verify-simplification.sh`, `npm run build` and both bundle checks pass. No browser checks (Shashwat verifies visually); `curl` on the dev server is fine.
- Commits carry only Shashwat's identity, no Claude trailer.

## Calls made in this plan (overrule any)

1. **Authoring is parent plus part tags with string attributes**, not JS data props. `next-mdx-remote` v6 strips `{...}` expressions by default (`blockJS: true`), and turning that off for a list literal is not worth it. Numbers arrive as strings (`value="1840"`) and flags as bare attributes (`accent`).
2. **Bad figure input fails the build**, with a message naming the kind, the figure's `title` and the part (posts are static, so the author sees it at once).
3. **Canvases:** wide 592 units (rendered 553 to 592px, from `sm`), narrow 268 units (rendered 268px on a 320px phone, capped at 400px). Wide text 12 (labels) and 13 (body); narrow the same. At the smallest render that is at least 11.2px.
4. **The narrow `Sequence` is a transcript**, not squeezed lifelines: a rail down the left, one entry per item, "BROWSER → BACKEND" as a mono label over the message.
5. **Draw-in skips a figure already on screen (or above it) when the page hydrates**, so nothing flashes from finished to blank; it plays only for figures that scroll in later.
6. **`Compare` (before/after) is deferred.** `CompareFrame` requires product logos, no Part 3 post has a before/after, and making the logo optional touches the case studies. Add it when a post needs one.
7. **A dev-only specimen page, `/dev/blog-kit`,** renders every kind through the real MDX path, for Shashwat's visual check and as Part 4's render sheet.

## Review Focus

1. A label longer than its room, including one unbreakable token (`/nudges/:id/dismiss`), on the narrow layout: it wraps inside its box or column and is hard-broken if it must be; no text runs past the canvas.
2. A Bars figure whose values are all `0`, or one value 100x the rest: no `NaN` or `Infinity` in any coordinate, zero bars still show their value label.
3. A figure already on screen at load, and any figure under reduced motion: the finished drawing stays, nothing blanks or replays.
4. Author mistakes: a `Message` naming an actor not in `actors`, two `accent` parts, `value="1,840"`, a `Step` outside a `Flow`: the build fails with a message naming the figure and the part.
5. A post with a code fence, a figure and a still: the fence does not take a figure number (fences are `figure.code` with no `data-count`); the figure is "Figure 1", the still "Image 1".

Each is pinned by a test in its owning task: 1 in Task 2 (`wrap`) and Task 3 (`layoutFlow`), 2 in Task 5, 3 in Task 2 (`drawInStart`), 4 in Tasks 3 to 5, 5 in Tasks 2 and 6.

---

### Task 1: Share the figure card and the video helpers

**Files:**
- Create: `components/common/figureCard.ts`
- Move (with `git mv`): `components/case-study/LoopVideo.tsx`, `VideoToggle.tsx`, `useVideoLoop.ts` to `components/media/`
- Modify: `components/case-study/FigureFrame.tsx` (drop `FIGURE_CARD`), `LoopFigure.tsx`, `ChoiceFigure.tsx`, `CompareSlider.tsx`, `DemoVideo.tsx` (imports)

**Interfaces:**
- Produces: `FIGURE_CARD = "relative rounded-lg bg-elevated px-2 py-4 sm:px-6"` from `@/components/common/figureCard` (no `mt-2`: the case studies add it with `cn(FIGURE_CARD, "mt-2")`, so their markup is unchanged). `@/components/media/LoopVideo`, `@/components/media/VideoToggle`, `@/components/media/useVideoLoop`, unchanged APIs.

- [ ] **Step 1:** Create the module, move the three files, update the five importers. `LoopFigure` and `ChoiceFigure` pass `cn(FIGURE_CARD, "mt-2")`.
- [ ] **Step 2: Run** `npx vitest run lib/caseStudies lib/workType.test.ts && npx tsc --noEmit -p . 2>&1 | grep -v "^.next/"`. Expected: tests PASS, no type errors outside `.next/`.
- [ ] **Step 3: Commit** `git commit -m "Share the figure card and the video helpers outside the case studies"`

### Task 2: Marks, the renderer, the frame and the draw-in

**Files:**
- Create: `lib/blog/figures/marks.ts`, `lib/blog/figures/check.ts`, `lib/blog/figures/drawIn.ts`, `lib/blog/figures/marks.test.ts`, `lib/blog/figures/drawIn.test.ts`
- Create: `components/blog/figures/FigureSvg.tsx`, `components/blog/figures/DrawIn.tsx` (client), `components/blog/figures/Figure.tsx`, `components/blog/figures/parts.ts`, `lib/blog/figures/frame.test.ts`
- Modify: `lib/motionVariants.ts`, `app/globals.css` (tokens beside `--duration-figure`; a "Blog figures" block after the post code-block rules)

**Interfaces:**
- Produces (`marks.ts`):
  ```ts
  export type Variant = "wide" | "narrow";
  export const CANVAS: Record<Variant, { width: number; minRender: number }>; // wide {592, 553}, narrow {268, 268}
  export const TEXT = { label: 12, body: 13 } as const;   // both variants
  export type Tone = "ink" | "soft" | "label" | "faint" | "accent";
  export type Mark =
    | { type: "line"; x1: number; y1: number; x2: number; y2: number; tone: Tone; dashed?: boolean; order: number }
    | { type: "head"; x: number; y: number; angle: number; tone: Tone; order: number } // arrowhead tip at x,y, angle in degrees
    | { type: "rect"; x: number; y: number; w: number; h: number; fill: "box" | "accentBox" | "bar" | "accentBar" | "cell" | "accentCell"; order: number }
    | { type: "text"; x: number; y: number; text: string; size: number; tone: Tone; anchor: "start" | "middle" | "end"; order: number };
  export type Layout = { width: number; height: number; marks: Mark[] };
  export function textWidth(text: string, size: number): number;           // text.length * 0.6 * size
  export function wrap(text: string, maxWidth: number, size: number): string[]; // greedy by words, hard-breaks a token longer than a line
  export function arrow(x1: number, y1: number, x2: number, y2: number, tone: Tone, order: number, dashed?: boolean): Mark[]; // line + head
  ```
- Produces (`check.ts`): `layoutProblems(layout: Layout, variant: Variant): string[]` (empty when fine): every number finite; every text at least 11px at `minRender` (`size * minRender / width >= 11`); every text's extent (from `anchor` and `textWidth`) inside `[0, width]`; every mark inside `[0, height]`. Tasks 3 to 5 assert `toEqual([])` on every layout they test.
- Produces (`drawIn.ts`): `drawInStart({ top, viewportHeight, reducedMotion }: { top: number; viewportHeight: number; reducedMotion: boolean }): "skip" | "arm"` (skip when reduced motion or `top < viewportHeight`); `DRAW_STEPS_MAX = 12` (orders above it share the last delay).
- Produces (components): `FigureSvg({ layout, title, variant })` renders `<svg viewBox role="img" aria-label={title}>` with `<title>` first, `class="fig-svg fig-wide hidden sm:block"` or `"fig-svg fig-narrow sm:hidden"`; each mark gets `class="fig-{tone|fill} fig-draw"` (solid lines, with `pathLength={1}`) or `"... fig-fade"` (everything else) and `style={{ "--i": Math.min(order, DRAW_STEPS_MAX) }}`. `DrawIn({ children })` wraps both SVGs in `<div class="fig-art">`, sets `data-draw="armed"` on mount when `drawInStart` says so, then `"play"` once 35% is visible, and disconnects. `Figure({ caption, children, count = "figure" })` renders `<figure class="post-fig" data-count={count}>` with `children` in a `FIGURE_CARD` div and `<figcaption>{caption}</figcaption>`; `count` is `"figure" | "video" | "image"`, a missing or empty caption throws. `collectParts<P>(children, Part, where: string): P[]` in `parts.ts`: the props of each child element, throwing `${where}: only <${Part.displayName}> goes inside` for any other element or non-blank text. `partOutside(name, parent)` returns a component that throws `<${name}> must sit inside <${parent}>`.
- Produces (tokens): `duration.figureDraw = 0.6` and `stagger.figure = 0.06` in `lib/motionVariants.ts`; `--duration-figure-draw: 600ms` and `--figure-step: 60ms` in `app/globals.css`.

- [ ] **Step 1: Write the failing tests.**
  - `marks.test.ts`: `wrap("drop the dead ones", 9 * 0.6 * 13, 13)` equals `["drop the", "dead ones"]`; `wrap("/nudges/:id/dismiss", 8 * 0.6 * 12, 12)` returns lines each at most 8 characters that join back to the input; `wrap("", 100, 12)` is `[]`. `arrow(0, 0, 100, 0, "ink", 0)` is a line plus a head at `x: 100` with `angle: 0`. `layoutProblems` flags a text of size 10 on `narrow`, a `start`-anchored text running past `width`, and a `NaN` coordinate, and returns `[]` for a clean two-mark layout.
  - `drawIn.test.ts`: `"skip"` for `reducedMotion: true`; `"skip"` for `top: 200, viewportHeight: 800` and for `top: -400`; `"arm"` for `top: 900, viewportHeight: 800`.
  - `frame.test.ts` (renders with `createElement` and `renderToStaticMarkup`): `Figure` with caption "It works." gives `data-count="figure"` and a `figcaption` containing "It works."; `Figure` with `caption=""` throws; `FigureSvg` on a one-line layout gives `role="img"`, `<title>` with the title, `pathLength="1"` on the solid line and `fig-fade` on a dashed one; `collectParts` throws on a `<p>` child and returns the props of two part children. `motionVariants` mirror: reading `app/globals.css`, `--duration-figure-draw` is `duration.figureDraw * 1000` ms and `--figure-step` is `stagger.figure * 1000` ms. The globals block holds `counter-reset: figure video image` under `.post-prose` and `figure.code` has no `data-count` (render `CodeBlock` with a fence child and assert it).
- [ ] **Step 2: Run** `npx vitest run lib/blog/figures`. Expected: FAIL, modules not found.
- [ ] **Step 3: Implement** the modules and components above, the tokens, and the CSS: under `.post-prose`, the counters (`counter-reset` on `.post-prose`; `.post-fig[data-count=X] > figcaption::before` increments X and prints "Figure N: " / "Video N: " / "Image N: " in mono, ink); the caption (`text-sm text-muted-foreground mt-2`); `.fig-svg { font-family: var(--font-mono) }` (check the mono family variable name in `app/globals.css`); `.fig-narrow { max-width: 400px; margin-inline: auto }`; tone classes (`fig-ink` / `soft` / `label` / `faint` / `accent` set `fill` on text and heads and `stroke` on lines, from `hsl(var(--foreground) / α)` and `var(--signal)`); rect fills (`box`: `--elevated` fill, `soft` stroke 1px; `accentBox`: signal stroke, `color-mix(in srgb, var(--signal) 12%, hsl(var(--elevated)))` fill; `bar` soft; `accentBar` signal; `cell` faint; `accentCell` signal); dashed lines `stroke-dasharray: 4 4`; draw-in: `.fig-art[data-draw="armed"] .fig-draw { stroke-dasharray: 1; stroke-dashoffset: 1 }`, `.fig-art[data-draw="armed"] .fig-fade { opacity: 0 }`, and `[data-draw="play"]` transitions to the finished state over `--duration-figure-draw` (lines) or `--duration-med` (fades) with `--ease-out` and delay `calc(var(--i) * var(--figure-step))`; under `prefers-reduced-motion: reduce` no transition and the finished state.
- [ ] **Step 4: Run** `npx vitest run lib/blog/figures`. Expected: PASS.
- [ ] **Step 5: Commit** `git commit -m "Add the blog figure frame, its marks, renderer and one-time draw-in"`

### Task 3: `Flow`

**Files:**
- Create: `lib/blog/figures/flow.ts`, `lib/blog/figures/flow.test.ts`, `components/blog/figures/Flow.tsx`

**Interfaces:**
- Consumes: Task 2's `Layout`, `CANVAS`, `TEXT`, `wrap`, `arrow`, `layoutProblems`, `Figure`, `FigureSvg`, `DrawIn`, `collectParts`.
- Produces: `type FlowStep = { label: string; note?: string; branch: boolean; accent: boolean }`; `parseFlow(title: string, raw: Record<string, unknown>[]): FlowStep[]`; `layoutFlow(steps: FlowStep[], variant: Variant): Layout`. Components `Flow({ title, caption, children })` and `Step` (the part; rendered alone it throws via `partOutside("Step", "Flow")`).
- MDX: `<Flow title="..." caption="..."><Step label="Receive" note="the raw event" /><Step label="Retry" branch /><Step label="Dedupe" accent /></Flow>`. A `branch` step hangs off the main step before it.

- [ ] **Step 1: Write the failing tests** in `flow.test.ts`:
  - `parseFlow` throws (message contains `Flow "T"`) for: no steps; one main step; more than 5 main steps; more than 3 branches on one step; a `branch` first; two `accent`; an empty `label`.
  - `layoutFlow` wide on 4 main steps: main boxes share one `y`, have increasing `x`, and an arrow joins each neighbour; numbers "01" to "04" appear as `label`-tone text; a branch box sits below its parent's box and is joined by a dashed line; the accent step's rect is `accentBox`.
  - `layoutFlow` narrow on the same steps: main boxes share one `x` and increase in `y`; the branch box's `x` is greater than its parent's.
  - Review Focus 1: a step labelled `"keep the ones whose routes match /nudges/:id/dismiss/everything"` gives `layoutProblems(..., v)` equal to `[]` for both variants, and every text mark of that step lies inside its box.
  - `layoutProblems` is `[]` for both variants of a 5-step flow with notes and 3 branches.
  - Rendering `Flow` (as in `frame.test.ts`) gives two `svg` elements and one `figcaption`; rendering `Step` alone throws.
- [ ] **Step 2: Run** `npx vitest run lib/blog/figures/flow.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement.** Wide: main boxes in one row, equal widths, 24-unit arrows between; inside a box, the number (label tone, `TEXT.label`), then the wrapped label (ink, `TEXT.body`), then the wrapped note (soft, `TEXT.label`); every main box as tall as the tallest; branch boxes stacked under their parent, same width, joined by a dashed line. Narrow: one column of full-width boxes with down arrows; branches indented 24 units with a dashed elbow from the parent's left edge. Order: data order, line before the box it leads to.
- [ ] **Step 4: Run** `npx vitest run lib/blog/figures`. Expected: PASS.
- [ ] **Step 5: Commit** `git commit -m "Add the Flow figure"`

### Task 4: `Sequence`

**Files:**
- Create: `lib/blog/figures/sequence.ts`, `lib/blog/figures/sequence.test.ts`, `components/blog/figures/Sequence.tsx`

**Interfaces:**
- Produces: `type SeqItem = { kind: "message"; from: string; to: string; label: string; note?: string; dashed: boolean; accent: boolean } | { kind: "work"; on: string; label: string; note?: string; accent: boolean }`; `parseSequence(title: string, actors: string, raw: { part: "Message" | "Work"; props: Record<string, unknown> }[]): { actors: string[]; items: SeqItem[] }` (`actors` is comma separated, trimmed); `layoutSequence(data, variant): Layout`. Components `Sequence({ title, caption, actors, children })`, parts `Message` and `Work`. `collectParts` gains an overload, or `Sequence` collects with a small local loop over both parts: either is fine, but non-part children still throw.
- MDX: `<Sequence title="..." caption="..." actors="Browser, Backend"><Message from="Browser" to="Backend" label="GET /nudges/active" /><Work on="Backend" label="read the account" note="plan, credits, milestones" /><Message from="Backend" to="Browser" label="the active list" dashed /></Sequence>`. `Work` items are numbered 1, 2, 3 in order.

- [ ] **Step 1: Write the failing tests** in `sequence.test.ts`:
  - `parseSequence` throws (message names `Sequence "T"` and the part) for: fewer than 2 or more than 4 actors; a duplicate actor; a `Message` whose `from` or `to` is not an actor (Review Focus 4); `from === to`; no items; more than 14 items; two `accent`.
  - Wide: one `faint` lifeline per actor, spanning from under its name to the bottom; each message is an `arrow` from the `from` lifeline's `x` to the `to` lifeline's `x`, with the head at the `to` side; a `dashed` message's line is dashed; items increase in `y` in data order; `Work` on the rightmost actor places its text to the left of that lifeline and on the leftmost to the right (each side picks the side with more room).
  - Narrow: no lifelines; one rail on the left; each item's first text is the uppercase header (`"BROWSER → BACKEND"` or `"BACKEND"`, `label` tone) and items increase in `y`.
  - `layoutProblems` is `[]` for both variants of the nudge post's first diagram written as data: actors `Browser, Backend`, the GET message, five `Work` items with the notes from `app/blogs/posts/building-a-nudge-service.mdx`, the dashed reply, the view and dismiss messages with their notes.
  - Rendering `Sequence` gives two `svg`; `Work` alone throws.
- [ ] **Step 2: Run** `npx vitest run lib/blog/figures/sequence.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement.** Wide: actor names (label tone, uppercase, centred on their lane) at the top; lanes evenly spread with 48 units of margin; message label above its arrow, note below, both wrapped to the span between the two lifelines; `Work` number in label tone then label and note, wrapped to the room on its side. Narrow: the transcript from call 4 (rail solid, dashed for a dashed message; a 4-unit dot on the rail per item, accent item's dot and text in accent).
- [ ] **Step 4: Run** `npx vitest run lib/blog/figures`. Expected: PASS.
- [ ] **Step 5: Commit** `git commit -m "Add the Sequence figure"`

### Task 5: `Grid` and `Bars`

**Files:**
- Create: `lib/blog/figures/grid.ts`, `lib/blog/figures/bars.ts`, `lib/blog/figures/gridBars.test.ts`, `components/blog/figures/Grid.tsx`, `components/blog/figures/Bars.tsx`

**Interfaces:**
- Produces: `parseGrid(title, raw: { total?: unknown; highlight?: unknown; label?: unknown }): { total: number; highlight: number; label?: string }`; `layoutGrid(data, variant): Layout`. `type Bar = { label: string; value: number; accent: boolean }`; `parseBars(title, unit: string | undefined, raw: Record<string, unknown>[]): { unit?: string; bars: Bar[] }`; `layoutBars(data, variant): Layout`. Components `Grid({ title, caption, total, highlight, label })`, `Bars({ title, caption, unit, children })` and the part `Bar`.
- MDX: `<Grid title="..." caption="..." total="48" highlight="12" label="sends" />`; `<Bars title="..." caption="..." unit="ms"><Bar label="Before" value="1840" /><Bar label="After" value="210" accent /></Bars>`.

- [ ] **Step 1: Read** the `dataviz` skill (form, bar labelling, contrast) and note anything that changes the layout below in the commit message.
- [ ] **Step 2: Write the failing tests** in `gridBars.test.ts`:
  - `parseGrid` throws for `total` missing, `"0"`, `"201"`, `"4.5"`, `"48 "`-style junk (`"4x"`), and for `highlight` above `total`.
  - `layoutGrid` wide with total 48, highlight 12: 48 `cell`/`accentCell` rects, exactly 12 `accentCell`, the first 12 in reading order; wide rows hold at most 25 cells, narrow at most 10; a header text `"12 of 48"` (ink) followed by `"sends"` (soft).
  - `parseBars` throws for fewer than 2 or more than 8 bars, `value="1,840"` (message suggests `1840`), a negative or non-finite value, two `accent`.
  - Review Focus 2: `layoutBars` on values `[0, 0]` and on `[1, 100]`: `layoutProblems` is `[]` for both variants, every bar width is finite and at least 0, and every bar has a value text (`"0 ms"`, `"100 ms"`, values formatted with `toLocaleString("en-US")`).
  - `layoutBars` wide: labels end-anchored in a left column, bars start at one shared `x`, the longest bar belongs to the largest value; narrow: each label sits above its bar.
  - `layoutProblems` is `[]` for both variants of an 8-bar chart with 20-character labels and a 200-cell grid.
- [ ] **Step 3: Run** `npx vitest run lib/blog/figures/gridBars.test.ts`. Expected: FAIL.
- [ ] **Step 4: Implement.** Grid: square cells with a gap of a fifth of a cell, cell size from the canvas width and the row length. Bars: plain bars `bar` (ink 62%), the accent bar `accentBar`; the bar track leaves room at the end for the widest value text; the wide label column is as wide as the longest label, capped at 40% of the canvas (longer labels wrap).
- [ ] **Step 5: Run** `npx vitest run lib/blog/figures`. Expected: PASS.
- [ ] **Step 6: Commit** `git commit -m "Add the Grid and Bars figures"`

### Task 6: Media: `Still`, `Loop`, `Demo`

**Files:**
- Create: `components/blog/media/MediaFrame.tsx`, `Still.tsx`, `Loop.tsx` (client), `Demo.tsx` (client), `lib/blog/media.test.ts`
- Modify: `app/globals.css` ("Blog figures" block: `.post-media`, `.post-media-chip`)

**Interfaces:**
- Consumes: Task 1's `LoopVideo`, `VideoToggle`, `useVideoLoop`; `TVideo` from `@/lib/caseStudies/types`; Task 2's `Figure` caption rules (same `figcaption` and `data-count`).
- Produces: `MediaFrame({ count, caption, chip, aspect, frameRef?, children })`: `<figure class="post-fig" data-count={count}>`, a `.post-media` box (`--elevated`, 1px `--border`, 12px radius, `overflow: hidden`, `aspect-ratio` from `aspect`), the chip (top right, Plex Mono `text-2xs`, muted, on `--background` at 85%) when `chip` is set, then the caption; empty caption throws. `Still({ src, alt, width, height, caption, chip? })`: `next/image` with `unoptimized` when `src` ends in `.gif`, chip defaults to `"gif"` for a GIF and none otherwise, `count="image"`; missing `alt` throws. `Loop({ src, poster, width, height, caption, chip = "loop" })`: `LoopVideo` + `VideoToggle` driven by `useVideoLoop`, `count="video"`. `Demo({ src, poster, width, height, caption, chip = "video" })`: the poster as a lazy `next/image` with a round play button (Phosphor `Play`, `aria-label="Play {caption's first words or 'video'}"`) centred; on press it renders `<video src controls autoPlay playsInline>` in its place and moves focus to it; `count="video"`. `width` and `height` arrive as strings from MDX: parse with `Number` and throw if not positive.

- [ ] **Step 1: Write the failing tests** in `lib/blog/media.test.ts` (render with `renderToStaticMarkup`):
  - `Still` with a `.gif` src renders an `img` whose `src` is the GIF itself (not `/_next/image`), the chip "gif", `data-count="image"`; with a `.webp` src it renders no chip; without `alt` it throws.
  - `Loop` renders a `video` with `muted`, `loop`, `preload="none"`, the chip "loop", a Play button, `data-count="video"`.
  - `Demo` renders no `video` before the press, a button named "Play …", the chip "video".
  - Any of the three with `caption=""` or `width="abc"` throws.
  - Review Focus 5: the counter CSS in `app/globals.css` keys on `.post-fig[data-count=...]` only (the `CodeBlock` half is in Task 2).
- [ ] **Step 2: Run** `npx vitest run lib/blog/media.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement** the four components and the CSS.
- [ ] **Step 4: Run** `npx vitest run lib/blog`. Expected: PASS.
- [ ] **Step 5: Commit** `git commit -m "Add the post media frame: Still, Loop and Demo"`

### Task 7: Wire into MDX, the specimen page, docs, gates

**Files:**
- Modify: `components/common/mdx.tsx` (register `Figure`, `Flow`, `Step`, `Sequence`, `Message`, `Work`, `Grid`, `Bars`, `Bar`, `Still`, `Loop`, `Demo`)
- Create: `lib/blog/specimen.ts` (the specimen MDX as a string), `app/dev/blog-kit/page.tsx`
- Modify: `docs/design-system.md` ("Blog posts": a Figures and a Media entry), `CLAUDE.md` (the blog kit bullet: Part 2 done, where the kit lives, the authoring form, "bad input fails the build"), `docs/blog-kit-handoff.md`

**Interfaces:**
- `/dev/blog-kit` follows `app/dev/radio/page.tsx`: `dynamic = "force-dynamic"`, `robots` noindex, `notFound()` outside development; renders `<article className="prose post-prose">` with `<CustomMDX source={SPECIMEN} />` inside a reading `Container`. `SPECIMEN` holds a paragraph, a code fence, one `Flow` with a branch and an accent, the nudge `Sequence`, a `Grid`, a `Bars`, a hand-SVG `Figure`, and one `Still` using an existing image in `public/blogs/`. No `Loop` / `Demo` (no short clip in `public/` to point at; note it on the page).

- [ ] **Step 1:** Register the components, write the specimen and the page.
- [ ] **Step 2: Run** `npm run dev` (port 3001) and `curl -s localhost:3001/dev/blog-kit`. Expected: 200, nine `role="img"` SVGs (two each for Flow, Sequence, Grid and Bars, and the hand SVG, which the specimen writes with `role="img"`), six `figcaption`s (five figures, one still), and no Next error overlay text. Also `curl -s -o /dev/null -w "%{http_code}" localhost:3001/blogs/building-a-nudge-service` is 200. Stop the dev server.
- [ ] **Step 3:** Write the docs and update the handoff (Part 2 done, how it was verified, next step: write the Part 3 plan from spec "Plan shape" 3, convert the nudge post's two `text` diagrams with `Sequence` and `Flow`).
- [ ] **Step 4: Run the gates:** `npm test`, `npm run lint` (0 errors; the 16 pre-existing warnings), `bash scripts/verify-simplification.sh`, `npm run build`, then `bash scripts/check-vice-hunt-bundle.sh` and `bash scripts/check-starter-pack-bundle.sh`. Expected: all pass.
- [ ] **Step 5: Commit** `git commit -m "Register the blog figures in MDX, add the kit specimen page and document Part 2"`
- [ ] **Step 6:** One whole-branch review of Part 2 (`superpowers:requesting-code-review`), fix what it finds, re-run the gates, commit, and record fixed versus open findings in the handoff.
