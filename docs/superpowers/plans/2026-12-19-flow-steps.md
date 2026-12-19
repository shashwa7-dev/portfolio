# Flow as steps down the page, and one figure card: Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. In this repo, run it lean (memory `lean-plan-execution`): tasks back to back, a commit each, the gates once in Task 4, one review at the end.

**Goal:** Redraw `Flow` as an HTML list of steps down a numbered rail (with copies, a "fails" side note and one fork into lanes that end or join), and give every drawn figure one card with a foot and a new caption label.

**Architecture:** `lib/blog/figures/flow.ts` parses the MDX parts into numbered steps and lanes with both draw orders baked in (pure, tested). `components/blog/figures/Flow.tsx` renders that as nested `<ol>`s inside the shared `DrawIn` card; CSS draws the rail, chips, lanes and join and runs the draw-in by `opacity` and `transform` only, a container query choosing side-by-side or stacked lanes and the matching draw order. `DrawIn` becomes one card with a foot (a count from the data, Replay, speed); `Sequence`, `Grid` and `Bars` keep their SVGs and only gain a count.

**Tech Stack:** Next.js 16, React 19 server components (only `DrawIn` is a client component), Tailwind 4 `@apply` in `app/globals.css`, vitest with `renderToStaticMarkup`.

**Spec:** `docs/superpowers/specs/2026-12-19-flow-steps-design.md` (read its "The design" and "Review" sections first).

## Global Constraints

- No em-dashes in any copy, docs included.
- No `text-[Npx]`: sizes from the type scale (`text-2xs`, `text-xs`, `text-sm`, ...). No literal easings or durations: use `--duration-figure-draw`, `--figure-step`, `--ease-figure-draw`, `--ease-out`, `--figure-speed` as the current draw-in does.
- Every new figure rule sits under `.post-prose`, in the "Blog figures and media" block of `app/globals.css`.
- Phosphor icons only, imported from `@phosphor-icons/react/ssr`.
- Colours: rail `--border-strong`; accent `--signal` (circle fill `color-mix(in srgb, var(--signal) 12%, hsl(var(--card)))`, as `.fig-accentBox`); chips `--elevated` fill, `--border` edge, 6px radius; fails `--destructive`, dashed edge.
- Type: step name Plex Mono `text-foreground` 13px; note DM Sans `text-muted-foreground` 13px, about 19px leading. Use `text-xs`/`text-sm` from the scale if no 13px key exists (check `tailwind.config.ts`; add none).
- Draw order capped at `DRAW_STEPS_MAX` (12) when written to the DOM.
- `bash scripts/verify-simplification.sh` must exit 0. Commits carry no Claude credit.

## Review Focus

1. **A long token in any Flow text** (a URL or `name="top_banner"` in a note, a long step name): it must never break inside a word or push past the card. Every whitespace-separated word in a name, note, copy, lane label or `fails` is at most `FLOW_LIMITS.maxWord` (22) characters, or the build fails naming the step. (Narrowest column: a stacked lane on a 320px phone, about 184px, 23 mono characters at 13px.) Test in Task 2.
2. **`copies` with a trailing comma or a blank** (`"a, b,"`, `"a,,b"`): refused as an empty copy, not drawn as an empty chip. Test in Task 2.
3. **Two forks or a split fork** (`Lane, Step, Lane`): refused with "one fork per figure". Test in Task 2.
4. **A reader who enlarges text**: circles are sized in rem (`size-6`) and "A1" fits; the lanes stack sooner because the query is in rem. CSS test in Task 2.
5. **No JavaScript, reduced motion, print**: every hiding rule is scoped to `[data-draw="armed"]`, so a Flow is fully drawn without `DrawIn`'s effect, and the count stays in the foot when the controls are gone. CSS tests in Tasks 1 and 2.

---

### Task 1: One card with a foot, and the new caption label

**Files:**
- Modify: `components/blog/figures/DrawIn.tsx`, `components/blog/figures/Figure.tsx`, `components/blog/figures/Sequence.tsx`, `Grid.tsx`, `Bars.tsx`, `Flow.tsx` (count only, still the old SVG this task)
- Modify: `lib/blog/figures/parse.ts`, `sequence.ts`, `grid.ts`, `bars.ts` (count functions)
- Modify: `app/globals.css` (card, foot, caption)
- Test: `lib/blog/figures/frame.test.ts`, `sequence.test.ts`, `gridBars.test.ts`, `lib/blog/media.test.ts` (caption only if it asserts the old text)

**Interfaces:**
- Produces: `DrawIn({ count, children }: { count: string; children: ReactNode })`; `DrawnFigure({ caption, where, count, children })`; `SvgPair({ title, wide, narrow }: { title: string; wide: Layout; narrow: Layout })` in `Figure.tsx` (the two `FigureSvg`s the SVG kinds pass as children); `plural(n: number, one: string, many = one + "s"): string` in `parse.ts`; `sequenceCount(d: SeqData)`, `gridCount(d: GridData)`, `barsCount(d: BarsData)`, each returning a string.

- [ ] **Step 1: Write the failing tests**

In `frame.test.ts`, replace "wraps a drawn figure in the shell..." with:

```ts
it("draws one card: the drawing, then a foot with the count, Replay and the speeds; then the caption", async () => {
  const { DrawnFigure } = await import("@/components/blog/figures/Figure");
  const out = html(createElement(DrawnFigure, { caption: "C.", where: "x", count: "4 steps" }, createElement("p", null, "art")));
  expect(out).not.toContain("fig-shell");
  expect(out.indexOf("fig-card")).toBeLessThan(out.indexOf("fig-art"));
  expect(out.indexOf("fig-art")).toBeLessThan(out.indexOf("fig-foot"));
  expect(out.indexOf("4 steps")).toBeLessThan(out.indexOf("Replay"));
  expect(out.indexOf("Replay")).toBeLessThan(out.indexOf("<figcaption"));
  expect(out.match(/aria-pressed="true"/g)).toHaveLength(1);
  expect(out).toMatch(/0\.5x.*1x.*2x/);
});
it("keeps the count when reduced motion removes the controls", () => {
  expect(css).toMatch(/@media \(prefers-reduced-motion: reduce\) \{\s*\.post-prose \.fig-controls \{\s*display: none;/);
  expect(css).not.toMatch(/\.fig-count[^{]*\{[^}]*display: none/);
});
it("labels captions in small uppercase mono with no colon", () => {
  expect(css).toContain('content: "Figure " counter(figure);');
  expect(css).toContain('content: "Video " counter(video);');
  expect(css).toContain('content: "Image " counter(image);');
  expect(css).toMatch(/\.post-fig > figcaption::before \{[^}]*uppercase/);
});
```

Counts (in the kinds' test files): `sequenceCount` of the specimen data (4 messages, 6 `Work`) is `"4 messages · 6 steps"`, of messages only `"2 messages"`, one message `"1 message"`; `gridCount({ total: 48, highlight: 12, label: "sends" })` is `"12 of 48 sends"`, `gridCount({ total: 30, highlight: 0 })` is `"30 squares"`; `barsCount` of two bars is `"2 bars"`.

- [ ] **Step 2: Run them, expect failures**

Run: `npx vitest run lib/blog/figures`
Expected: FAIL (no `fig-foot`, no count functions, old caption content).

- [ ] **Step 3: Implement**

- `DrawIn`: one `.fig-card` holding `.fig-art` (children, `--figure-speed` style) then `.fig-foot` (`.fig-count` with the count, then `.fig-controls` with Replay and the speed group, as today). Fix the handoff's open point: `replay(next?: DrawSpeed)` sets `el.style.setProperty("--figure-speed", String(next ?? speed))` before arming, and the speed buttons call `setSpeed(s); replay(s)`.
- `DrawnFigure` passes `count` and its children to `DrawIn`; `SvgPair` renders the two `FigureSvg`s. `Sequence`, `Grid`, `Bars` pass `count={kindCount(data)}` and `<SvgPair .../>`. `Flow` passes `count={plural(steps.filter((s) => !s.branch).length, "step")}` for now (Task 2 replaces it).
- `sequenceCount`: messages then work, as `plural(n, "message")` and `plural(n, "step")`, the zero part omitted, joined with `" · "`.
- CSS: delete `.fig-shell`. `.fig-card` is the one surface: `rounded-xl border border-border bg-card`, `box-shadow: 0 1px 0 hsl(var(--foreground) / 0.04)`; padding moves to `.fig-art` (`px-2 py-4 sm:px-6`). `.fig-foot`: `flex items-center justify-between gap-2 border-t border-border px-2 sm:px-3 font-mono text-xs text-muted-foreground`. `.fig-controls` loses its `mt-0.5`; its hidden-until-ready and reduced-motion rules stay. Caption: `figcaption` `mt-2 text-xs text-muted-foreground`; `::before` `font-mono uppercase tracking-label text-foreground mr-2`, content without the colon.

- [ ] **Step 4: Run them, expect a pass**

Run: `npx vitest run lib/blog`
Expected: PASS.

- [ ] **Step 5: Commit**

`git commit -m "Put every drawn figure in one card with a foot, and label captions in small caps"`

---

### Task 2: Flow as steps, copies, a side note and one fork

**Files:**
- Rewrite: `lib/blog/figures/flow.ts`, `lib/blog/figures/flow.test.ts`
- Rewrite: `components/blog/figures/Flow.tsx` (adds the `Lane` part)
- Modify: `components/common/mdx.tsx` (register `Lane` beside `Step`)
- Modify: `app/globals.css` (a "Flow" sub-block after the draw-in rules)

**Interfaces:**
- Consumes: `DrawnFigure`, `plural` (Task 1); `text`, `optionalText`, `flag`, `atMostOneAccent` (`parse.ts`); `collectParts`, `partOutside` (`parts.ts`); `DRAW_STEPS_MAX`.
- Produces:

```ts
export type FlowPart =
  | { part: "Step"; props: Record<string, unknown> }
  | { part: "Lane"; props: Record<string, unknown>; parts: FlowPart[] };
export type DrawAt = { par: number; stack: number };
export type FlowStep = { n: string; label: string; note?: string; accent: boolean; copies: string[]; fails?: string; at: DrawAt };
export type FlowLane = { letter: "A" | "B" | "C"; label: string; steps: FlowStep[]; end: DrawAt };
export type FlowData = { before: FlowStep[]; lanes: FlowLane[]; after: FlowStep[] };
export const FLOW_LIMITS = { maxMain: 6, minMainNoFork: 2, minLanes: 2, maxLanes: 3, minLaneSteps: 1, maxLaneSteps: 5, minCopies: 2, maxCopies: 4, maxWord: 22 } as const;
export function parseFlow(title: string, parts: FlowPart[]): FlowData;
export function flowCount(d: FlowData): string;
```

`Flow.tsx` reads its children with `collectParts(children, [Step, Lane], ...)` and, for each `Lane`, its `props.children` the same way (`[Step, Lane]`, so a nested Lane reaches `parseFlow` and gets its own message).

- [ ] **Step 1: Write the failing tests** (`flow.test.ts`, replacing the file)

Refusals, each `toThrow(/Flow "T"/)` plus the message fragment: no steps; one step and no fork (`/2 to 6/`); seven main steps; a fork with no step before it; a Lane, a Step, a Lane (`/one fork per figure/`); one Lane, four Lanes; an empty Lane, a Lane of six; a Lane in a Lane (`/split it into two figures/`); a Lane with no `label`; two accents (one main, one in a lane); `copies="a"` and `copies="a, b, c, d, e"`; `copies="a, b,"` and `copies="a,,b"` (`/empty/`); a 23-character word in a name, in a note, in a copy, in a lane label and in `fails` (`/22 characters/`).

Reading: `parseFlow("T", ...)` of the spec's Truffy example (`/api/chat`, then lanes "a question" (Gemini, stream) and "an email" (collect, validate with `fails`, preview `accent`)) equals:
- `before[0]`: `n: "1"`, `at: { par: 0, stack: 0 }`, `copies: []`.
- lane A `letter "A"`, steps `n "A1"` at `{1, 1}`, `"A2"` at `{2, 2}`, `end {3, 3}`; lane B steps `"B1"` at `{1, 3}`, `"B2"` at `{2, 4}` with `fails: "asks for that field again"`, `"B3"` at `{3, 5}` accent, `end {4, 6}`. `after: []`.
- A join: two main steps, lanes of 2 and 1, then two main steps: the after steps are `n "3"` at `{4, 5}` and `"4"` at `{5, 6}`.
- `copies="top_banner, bottom_toast, floating"` gives the three trimmed names.
- `flowCount`: 4 plain steps `"4 steps"`; the Truffy flow `"1 fork · 6 steps"`.

Rendering (`renderToStaticMarkup(createElement(Flow, { title: "T", caption: "C." }, ...parts))`):
- `<ol class="flow-steps" aria-label="T"` once at the top; `role="img"` absent.
- every `.flow-dot` is `aria-hidden="true"` and holds its number; lane heads read `A · a question`.
- the forking step's `<li>` contains the lanes (the lanes sit inside it, so the top list's numbering stays right); `.flow` carries `data-lanes="2"` and `data-fork="end"` (or `"join"`).
- a joined step holds `after A or B` (three lanes: `after A, B or C`); an ending fork renders one `.flow-end` per lane and no "after".
- chips: one `.flow-copy` per copy, the first `data-accent` only on an accent step; the side note reads `fails: asks for that field again`.
- each `.flow-draw` element's style carries `--i-par` and `--i-stack`, capped at 12 (one step, then lanes of 5, 5 and 3: lane C's end is at stack 14 and writes 12).
- `<Step>` outside `<Flow>` and `<Lane>` outside `<Flow>` throw.

CSS (read `app/globals.css` as `frame.test.ts` does):
- `.flow` declares `container: flow / inline-size`; there is an `@container flow (min-width: 33rem)` rule naming `[data-lanes="2"]` and one at `49rem` naming `[data-lanes="3"]`, each setting `--i: var(--i-par)`; the default sets `--i: var(--i-stack)`.
- `.flow-dot` uses `size-6`.
- no `.flow` rule transitions `height`, `width`, `top` or `left` (only `opacity` and `transform`); every Flow rule that sets `opacity: 0` or a `scale` is inside `[data-draw="armed"]`.

- [ ] **Step 2: Run them, expect failures**

Run: `npx vitest run lib/blog/figures/flow.test.ts`
Expected: FAIL (old `parseFlow` signature, no `Lane`).

- [ ] **Step 3: Implement `parseFlow` and `flowCount` in `flow.ts`**

Delete `layoutFlow`, its constants and helpers. Error messages start with `Flow "T"` and name the step (`step 3`, `lane B step 2`). Main steps are numbered in reading order across the fork (`before` then `after`); lanes take letters A to C. Order rules, with `k = before.length` and lane lengths `L`:
- `before[i]`: `{ i, i }`.
- lane `j` step `m`: `par = k + m`, `stack = k + L[0] + ... + L[j-1] + m`; `end`: one past its last step in each set.
- `after[i]`: `par = k + max(L) + i`, `stack = k + sum(L) + i`.
- No fork: every step `{ i, i }`.

- [ ] **Step 4: Implement `Flow.tsx` and register `Lane`**

Markup, a server component (spec "What a reader sees"):

```
div.flow[data-lanes][data-fork]
  ol.flow-steps[aria-label=title]
    li.flow-step[data-accent]
      span.flow-dot.flow-draw.flow-rise[aria-hidden] (n)
      span.flow-rail.flow-draw[aria-hidden]           (segment below the dot; not on the last step)
      div.flow-body.flow-draw.flow-rise
        span.flow-after (joined step only, "after A or B")
        span.flow-name, ul.flow-copies > li.flow-copy, p.flow-note, p.flow-fails (icon + "fails: ...")
      div.flow-lanes (inside the forking step's li)
        div.flow-lane > p.flow-lane-head.flow-draw.flow-rise, ol.flow-steps (lane steps), span.flow-end.flow-draw[aria-hidden] (ending fork)
      span.flow-join.flow-draw[aria-hidden] (joining fork: the bar back to the main rail)
```

Each `.flow-draw` gets `style={{ "--i-par": min(at.par, DRAW_STEPS_MAX), "--i-stack": min(at.stack, DRAW_STEPS_MAX) }}`. `Flow` passes `count={flowCount(data)}` to `DrawnFigure`. Side-note icon: a Phosphor return arrow (`ArrowUUpLeft`), `aria-hidden`.

- [ ] **Step 5: CSS ("Flow" sub-block)**

- Rail: dots `size-6 rounded-full` with the number centred in mono `text-2xs`, on `--card` with a 1px `--border-strong` edge; `.flow-rail` 1px wide in `--border-strong`, `transform-origin: top`. Accent: dot and name in `--signal`, dot filled as in Global Constraints.
- Name over note per Global Constraints; `overflow-wrap: normal` on all Flow text (the word cap is what keeps it inside).
- Chips: `inline-flex` wrapping row, mono `text-2xs`, `--elevated` / `--border` / 6px radius; `[data-accent]` chip in `--signal`.
- Fails: `text-2xs`, `--destructive` text, a dashed 1px `--destructive` edge, rounded, icon then text.
- Lanes stacked by default, each hung off the main rail inside the forking step's body column, with its own rail; lane head uppercase mono `text-2xs tracking-label text-muted-foreground`; `.flow-end` a small `--border-strong` dot; `.flow-join` hidden while stacked (the main rail carries on). Side by side inside the two container queries: `.flow-lanes` a grid of equal columns with `--s-2` gap, `.flow-join` shown (a horizontal bar under the lanes back to the main rail, `transform-origin: right`), `.flow-after` hidden.
- Draw-in: `.post-prose .flow-draw { --i: var(--i-stack); }`, overridden in the queries. Armed: `.flow-rise` `opacity: 0; transform: translateY(4px)`; `.flow-rail` `transform: scaleY(0)`; `.flow-join` `transform: scaleX(0)`; `.flow-end` `opacity: 0`. Play: transitions on `opacity, transform` over `calc(var(--duration-figure-draw) / var(--figure-speed, 1))` (rise at `* 0.6` on `--ease-out`, rails and the join on `--ease-figure-draw`), delay `calc(var(--i, 0) * var(--figure-step) / var(--figure-speed, 1))`. Add `.flow-draw` elements to the existing reduced-motion/print reset (no transition, no transform, opacity 1).

- [ ] **Step 6: Run the tests, expect a pass**

Run: `npx vitest run lib/blog`
Expected: PASS.

- [ ] **Step 7: Commit**

`git commit -m "Draw Flow as numbered steps down a rail, with copies, a fails note and one fork"`

---

### Task 3: The nudge post, the specimen and the docs

**Files:**
- Modify: `app/blogs/posts/building-a-nudge-service.mdx` (Figure 2)
- Modify: `lib/blog/specimen.ts` (the Flow section)
- Modify: `docs/design-system.md` ("Blog posts", the figure paragraph), `CLAUDE.md` (blog-kit bullet), `docs/superpowers/specs/2026-12-18-blog-kit-design.md` (dated note)

- [ ] **Step 1: The nudge post.** Figure 2's three `NudgeSlot` steps become one:

```mdx
<Step label="NudgeSlot" copies="top_banner, bottom_toast, floating" note="one per placement; each picks the highest priority nudge for its name" accent />
```

The other steps and the caption stay as they are.

- [ ] **Step 2: The specimen.** Replace the `## Flow` section with three figures: a plain Flow with `copies` and a `fails` (the old "event becomes a nudge" steps, `Retry` turned into `fails="retries on a 5xx"` on Receive, and copies on Send, e.g. `copies="email, in-app"`); the spec's Truffy example (a fork that ends); and a cache read that joins (`request` then lanes "hit" (read cache) and "miss" (fetch origin, write cache), then `respond`). Every word at most 22 characters.

- [ ] **Step 3: Docs.** In `docs/design-system.md`, rewrite the `Flow` sentence (HTML list down a numbered rail; up to 6 main steps; `copies` 2 to 4; `fails`; one fork of 2 or 3 `Lane`s of 1 to 5 steps that end, or join when a main step follows; side by side from a 33rem card for two lanes and 49rem for three; no word over 22 characters) and the card sentence (one `.fig-card` with a `.fig-foot`: the count left, Replay and speed right; `.fig-shell` is gone), and the caption ("FIGURE 2" in small uppercase mono, no colon). Update the example line to a Flow with a `Lane`. In `CLAUDE.md`'s blog-kit bullet add: "`Flow` is HTML (an ordered list, `components/blog/figures/Flow.tsx`), not `FigureSvg`; the other drawn kinds stay SVG, and every drawn figure sits in one card with a foot (`DrawIn`)." In the 2026-12-18 spec, a dated note under Flow pointing to the 2026-12-19 spec.

- [ ] **Step 4: Check.** `npx vitest run` passes; `grep -n "—" docs/design-system.md CLAUDE.md lib/blog/specimen.ts app/blogs/posts/building-a-nudge-service.mdx` finds nothing new.

- [ ] **Step 5: Commit**

`git commit -m "Move the nudge post and the kit specimen onto the new Flow, and document it"`

---

### Task 4: Gates, review, handoff

- [ ] **Step 1: Gates.** `npm test` (all pass), `npx tsc --noEmit` (clean outside `.next/`), `npm run lint` (0 errors, the 16 old warnings), `bash scripts/verify-simplification.sh` (all pass), `npm run build` (success), `bash scripts/check-vice-hunt-bundle.sh` and `bash scripts/check-starter-pack-bundle.sh` (pass). With `npm run dev`, `curl -s -o /dev/null -w "%{http_code}"` on `/blogs/building-a-nudge-service` and `/dev/blog-kit`: `200` each. No browser check (memory `no-browser-verification-steps`).
- [ ] **Step 2: Review.** One whole-branch review with `superpowers:requesting-code-review` against the spec and this plan; fix what it finds that is small, list the rest.
- [ ] **Step 3: Handoff.** Update `docs/blog-kit-handoff.md`: what was built and verified (commands and results), review findings, what Shashwat should look at (the nudge post and `/dev/blog-kit`, light and dark, phone width), then Part 3. Commit it.
