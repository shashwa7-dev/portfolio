# Flow as steps down the page, and one figure card

Date: 2026-12-19. Branch `feat/blog-kit`. Builds on `2026-12-18-blog-kit-design.md` (sections 3 and 6) and changes two things it settled: how `Flow` is laid out and drawn, and the card and caption every drawn figure sits in.

Mockups: `.superpowers/brainstorm/90955-1797623300/content/flow-structure.html` (the three layouts, option A picked) and `flow-branching.html` (lanes, a join, chips, a side note, desktop and phone). Both are git-ignored; open them through the companion or straight from disk.

## Why

Shashwat looked at the nudge post and said the figures do not look polished, and "flow is just one horizontal line, not sure when to break or how to structure it". What was wrong on the page (2026-12-19, 1440px, light):

1. Words broke mid-token (`top_bann|er`, `bottom_t|oast`, a lone `"`): the mono wrap splits any word longer than a box line.
2. Everything was Plex Mono, sentences included.
3. Main boxes were forced to one height, so short ones were mostly empty.
4. Branches hung under box 3 on a dashed stub, and the arrows were tiny.
5. The frame read as a double border: the grey `fig-shell` around the white `fig-card`.
6. "Figure 2:" in mono at body size sat next to a smaller sans caption.

And a gap in the model: today's `branch` only hangs copies of a step beside it. It cannot draw a real fork (the Truffy post's "a question goes to Gemini, an email goes through five steps").

## Goals

- `Flow` reads top to bottom like the post, at any length, the same on a phone, with no line-break rule to decide.
- It can draw the three kinds of branching posts actually have: copies of one step, a fork into lanes (which end or join), and a step that can fail and send you back.
- No word ever breaks inside itself.
- One card for every drawn figure, with its controls inside it, and a caption whose label matches it.

## Non-goals

- Restyling `Sequence`, `Grid` or `Bars` beyond the shared card and caption. Shashwat picked the committed `Sequence` look on 2026-12-19 (memory `editorial-figures-stay-simple`); its type stays as it is.
- Moving the Truffy post onto the kit. That is Part 3; this work only makes the lanes it needs exist.
- Touching the case-study figures or `FIGURE_CARD` (shared with them).

## Anti-goals

- A general graph or tree drawer. Nesting is where it gets messy: one fork per figure, and a lane cannot fork again.
- Any return of the restyle Shashwat rolled back on 2026-12-19 (bigger type, boxed column steps, a step cap that forced a rewrite of the post).

## Approaches considered

**Layout** (shown side by side in the companion; Shashwat picked A, then checked A against branching and said "looks fine"):

- **A. Steps down the page (picked).** A numbered rail down the left; each step is a mono name over a sans note. Never needs a break rule; any length fits; a phone shows the same figure.
- B. A row of names with the notes as a numbered key below, slots fanning out and back. Keeps the left-to-right picture, but only up to about four steps, so it still needs A as the fallback for long flows and phones: two layouts.
- C. Today's row, fixed (auto heights, sans notes, slots inside box 3). Closest to today, but notes get about 14 characters a line.

**Rendering: HTML, decided by Shashwat on 2026-12-19.** He had asked "why not SVG?"; both work and the reader would see no difference, and he picked HTML from the two below.

- **HTML and CSS, an ordered list (picked).** The browser wraps the sans notes at spaces, so nothing is measured; one markup serves desktop and phone through a container query; respects the reader's text size; a screen reader gets the steps as a list. Cost: a second rendering path outside `FigureSvg`, and the rail and bars drawn in CSS.
- SVG through `FigureSvg` (not picked). One renderer for the whole kit, exact geometry, a real stroke draw-in, build-time layout checks. Cost: SVG cannot wrap text and DM Sans has no fixed advance, so the notes need a DM Sans advance-width table (extracted from the font, regenerated if it changes) with a safety margin; the text scales with the figure and ignores the reader's text size, so it keeps two fixed layouts (wide side-by-side lanes, narrow stacked); a screen reader gets only the title unless a hidden text copy is added.

## The design

### What a reader sees

- A rail down the left: a 24px circle per step holding its number, joined by a 1px `--border-strong` line. Main steps are numbered 1, 2, 3; lane steps A1, A2, B1.
- Beside each circle: the step's name in Plex Mono (`text-foreground`, 13px), then its note in DM Sans (`text-muted-foreground`, 13px / about 19px). Notes wrap at spaces only.
- One step may be the accent: its circle and name in `--signal`, the circle filled with a light mix of it. At most one per figure.
- **Copies** (several instances of one step, such as three `NudgeSlot`s): a row of mono chips under the name (`--elevated` fill, `--border` edge, 6px radius), wrapping as needed. On the accent step the first chip takes the accent.
- **Side note** (a step that can fail and send you back): one small line under the note, a return-arrow icon and "fails: …", in `--destructive` with a dashed edge of it. `--destructive` already means "what went wrong" in the case-study figures.
- **Fork:** after a main step, the rail splits into 2 or 3 lanes. Each lane has a small uppercase mono head ("A · a question") and its own steps on its own rail. Side by side when every lane gets enough room (a container query on the card; the builder picks the breakpoint so a lane's text column never drops below about 200px), stacked otherwise, each stacked lane hung off the main rail.
- A fork either **ends** (each lane closes with a small end dot, no text) or **joins**: if a main step follows the lanes, a bar runs back to the main rail and numbering carries on. Stacked, the join is the rail carrying on below the last lane, and the joined step shows a small mono "after A or B" ("after A, B or C") above its name, shown only while the lanes are stacked.
- No arrowheads: the numbers and the rail give the direction.

### In MDX

Still data, string attributes only (`blockJS` stays on):

```mdx
<Flow title="..." caption="...">
  <Step label="/api/chat" note="Every message hits one route, which decides what you are asking for." />
  <Lane label="a question">
    <Step label="Gemini" note="Answers from the site's memory file." />
    <Step label="stream" note="Tokens come back over Server-Sent Events." />
  </Lane>
  <Lane label="an email">
    <Step label="collect" note="Address, subject, message, one at a time." />
    <Step label="validate" note="Each field, before it is accepted." fails="asks for that field again" />
    <Step label="preview" note="Shows exactly what will be sent." accent />
  </Lane>
</Flow>
```

- `copies="top_banner, bottom_toast, floating"` on a `Step` draws the chips.
- `fails="..."` draws the side note.
- A main `Step` after the `Lane`s makes them join; none makes them end.
- `branch` is removed. The nudge post's Flow becomes one `NudgeSlot` step with `copies`.

### Build errors (the build fails, naming the figure, as today)

- At most 6 main steps. A figure with no fork needs at least 2; a figure with a fork needs at least 1 before it (the Truffy flow has one). At most one fork, of 2 or 3 lanes; 1 to 5 steps per lane.
- A `Lane` inside a `Lane`: "split it into two figures".
- At most one accent; 2 to 4 copies, none empty.
- A step name too long to fit the narrowest lane column without breaking inside a word (the builder sets the character cap from the mono advance and that column width).
- Anything that is not `Step` or `Lane` inside `Flow`, or not `Step` inside `Lane`.

### Draw-in

Same trigger, tokens and controls as today (`data-draw` armed and play, `--duration-figure-draw`, `--figure-step`, `--ease-figure-draw`, `--figure-speed`, `DRAW_STEPS_MAX`). Each step's circle and text rise and fade in; the rail segment under it grows down from its top by `transform` only. Order: main steps in turn, then the lanes, then the join. Side by side, the lanes draw in parallel (A1 with B1, A2 with B2); stacked, lane after lane (A1, A2, B1, …), so a lane below the fold is not already drawn when it scrolls in. The pure, tested order function returns both delay sets, and the container query picks one through a CSS custom property per step. Reduced motion and no JavaScript: drawn, still, as today.

### The card, for every drawn figure

Replaces `fig-shell` + `fig-card` + the controls under the shell, in `DrawIn`, so `Flow`, `Sequence`, `Grid` and `Bars` all change:

- One surface: `bg-card`, a 1px `--border` hairline, 12px radius, a faint 1px shadow, the drawing padded inside.
- A foot inside the card under a `--border` hairline: on the left a short mono count from the data (Flow "4 steps" or "1 fork · 8 steps"; the builder words the others, e.g. "5 messages", from each kind's data), on the right Replay and the 0.5x / 1x / 2x toggle as today. The controls stay hidden until hydrated and gone under reduced motion; the count stays, so the foot is never empty.
- Hand-drawn `<Figure>` keeps `FIGURE_CARD` (shared with the case studies).

### The caption, for every post figure and medium

`Figure`, `Still`, `Loop` and `Demo` share `.post-fig > figcaption`: the counter label becomes small uppercase mono ("FIGURE 2", "IMAGE 1", "VIDEO 1"), no colon, in `text-foreground`, on the caption's baseline with a small gap, the caption text in sans `text-muted-foreground` at the same small size. Sizes from the type scale only (no `text-[Npx]`).

## Where it lands

- `lib/blog/figures/flow.ts`: the new parse (steps, lanes, copies, fails, limits) and the pure numbering and draw order; `layoutFlow` and its marks go. Tests in `flow.test.ts` rewritten to match.
- `components/blog/figures/Flow.tsx`: renders the list; a `Lane` part joins `Step`.
- `components/blog/figures/DrawIn.tsx` and the "Blog figures and media" CSS block: the one card and its foot. `DrawnFigure` passes the count.
- `app/blogs/posts/building-a-nudge-service.mdx`: Figure 2 with `copies`.
- `lib/blog/specimen.ts` (`/dev/blog-kit`): a Flow showing a fork that ends, one that joins (two figures), copies and a side note.
- Docs: `docs/design-system.md` "Blog posts", the CLAUDE.md blog-kit bullet (Flow is HTML, not `FigureSvg`), a dated note in `2026-12-18-blog-kit-design.md`.

## Left to the builder

- Class names, the exact container-query breakpoint (within the 200px lane rule), spacing values, and the chip and side-note icon (Phosphor, from `/ssr`).
- How the rail and the fork and join bars are drawn (borders, pseudo-elements or small inline SVG), as long as the draw-in moves them by `transform` only.
- The count wording for `Sequence`, `Grid` and `Bars`.
- The exact name-length cap.

## Calls I made (check these)

1. HTML for `Flow`, not `FigureSvg`: decided by Shashwat on 2026-12-19 (see "Rendering" above).
2. No arrowheads on the rail.
3. `fails` drawn in `--destructive`.
4. On an accent step with copies, the first chip takes the accent.
5. The count in the card's foot stays under reduced motion, so the foot is never empty.
6. `Sequence`'s type is untouched; it only gets the new card and caption.
7. A forked figure needs only 1 main step before the fork (the builder check found the limits contradicted the Truffy example).
8. Stacked lanes draw one after the other; side by side they draw in parallel.
9. A lane that ends gets the end dot alone (the mockup's "done" text is dropped); a joined step says "after A or B" only while the lanes are stacked.

## Review (2026-12-19, after the HTML decision)

Checked against the code (`DrawIn.tsx`, `Figure.tsx`, `Flow.tsx`, `drawIn.ts`, the figure CSS, the post markdown route). Four gaps, settled here:

1. **The title.** In SVG it is the `<title>`, never shown. In HTML it stays unseen: it names the list (`aria-label` on the `<ol>`), and the build still requires it. The step circles and their numbers are `aria-hidden`, since the list already numbers the steps; lane heads and "after A or B" are real text.
2. **The nudge post's note.** Its `NudgeSlot` note today carries one slot's name (`name="top_banner": picks the highest priority nudge`). With `copies` the names move to the chips, so the note becomes about every copy (for example "each picks the highest priority nudge for its name"). Shown to Shashwat in the summary; a wording change only.
3. **The speed fix.** The open point from the handoff (a speed button sets state, then replays before the new `--figure-speed` may have reached the DOM) is fixed in the new card: `replay(speed)` writes `--figure-speed` on the element itself before it plays.
4. **`DrawnFigure`'s shape.** It now takes the drawing as children plus the count, so `Flow` passes its list and the SVG kinds pass their two `FigureSvg`s. `DRAW_STEPS_MAX` (12) still caps the order, so a 21-step forked figure does not draw for seconds.

Nothing else changes: the markdown route serves the raw MDX, so the new `<Lane>` and `copies` read fine there as they are.

## Change (2026-12-19, after the first build)

Shashwat asked for the diagram wrapper to match the homepage project cards, as on 2026-12-19 morning. So "The card, for every drawn figure" no longer holds as one surface: a drawn figure sits in `.fig-shell` (`GalleryFrame`'s grey, a 1px `border-strong` edge, 12px corners, 2px then 4px of padding) around `.fig-card` (white, 8px corners, the drawing only), and the foot (count left, Replay and speed right) sits on the shell under the card, with no hairline. The caption and everything else stand.
