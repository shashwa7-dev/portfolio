# Blog kit handoff

Updated 2026-12-19 (evening). Branch `feat/blog-kit`, not pushed. Last commit `fa8ea93`. **Nothing from 2026-12-19 is committed** (see "Uncommitted" below); Shashwat has not yet said yes to the commit.

## Start here (next session)

1. **Ask Shashwat the one open decision: is `Flow` drawn in HTML or SVG?** Both are written up in `docs/superpowers/specs/2026-12-19-flow-steps-design.md`, "Approaches considered", "Rendering". My recommendation is HTML; he asked "why not SVG?" and wanted to decide tomorrow. The rest of that spec is agreed (he picked the layout in the companion and said "looks fine" to the branching).
2. Once decided, update that section of the spec (and "Calls I made", item 1), get his approval of the spec, then **ask to commit** the uncommitted work below as one commit (figure frame, draw-in, media, post type) before building on it.
3. Then invoke `superpowers:writing-plans` on the spec and build it lean (memory `lean-plan-execution`).
4. Part 3 (posts onto the kit) and Part 4 (the `blog-kit` skill) follow; scope for Part 3 is in "Part 3 scope" below.

Read first, in order: this section, the new spec, `components/blog/figures/DrawIn.tsx`, `lib/blog/figures/flow.ts`, the "Blog figures and media" block in `app/globals.css` (around line 814).

## Session 2026-12-19 (evening): Flow redesign, design only

No code changed. What happened:

- Shashwat looked at the nudge post: the figures "don't look polished", and "flow is just one horizontal line, not sure when to break or how to structure it".
- Found on the page (1440px, light): words broken mid-token in Flow boxes (`top_bann|er`), everything in Plex Mono, equal-height boxes mostly empty, branches hung on a dashed stub, tiny arrows, a double border from `fig-shell` around `fig-card`, and "Figure 2:" in mono at body size beside a smaller sans caption.
- Visual companion, screen 1 (`flow-structure.html`): A steps down the page, B a row of names with notes below, C today's row fixed. All three with the new card and caption. **A picked.**
- Screen 2 (`flow-branching.html`): A when it branches. Three marks: chips for copies of one step, lanes for a real fork (end or join), a red "fails" side note. Truffy's question-or-email flow and a made-up cache fork that joins, desktop and phone. **"Looks fine."**
- Today's `branch` cannot draw a real fork at all (it only hangs copies off a step), so the lanes are new work either way.
- Spec written and builder-checked (two gaps found and settled in it: a forked figure needs only 1 main step; stacked lanes draw one after another).
- Mockups are in `.superpowers/brainstorm/90955-1797623300/content/` (git-ignored). The companion server was stopped; restart it with the brainstorming skill's `scripts/start-server.sh --project-dir <repo>` to show them again (same folder, open the newest file or the named one).

Verified this session (no code changed since the earlier gates): `npm test` 855 pass; `bash scripts/verify-simplification.sh` all pass; `npx tsc --noEmit` clean outside `.next/`. `curl`: the nudge post and `/dev/blog-kit` return 200.

## Uncommitted (all from 2026-12-19, ask before committing)

26 files: the figure frame, slower draw-in, Replay and speed, post type matching the work pages, media frame tweaks (detail in the next section), plus this handoff, `docs/design-system.md`, the 2026-12-18 spec's dated note, and the new spec `docs/superpowers/specs/2026-12-19-flow-steps-design.md` (untracked). Note: the new spec replaces the frame from the section below (`fig-shell` + `fig-card` + controls under the shell) with one card and a foot, so that part will change again once built.

## Part 3 scope (found 2026-12-19)

- Truffy post (`truffy-agent.mdx`): two `<Image>` become `<Still>` with captions; the five-step table becomes a `Flow` with a fork (question to Gemini, email through collect, validate, preview, rate check, send), which needs the lanes from the new spec.
- Drawing-faces post (`drawing-faces-with-code.mdx`): three `<Image>` become `<Still>` with captions. Keep the paint-order list and the presentation table as they are. Optional: a `Flow` for "Deciding and drawing are separate"; Shashwat has not answered whether he wants it.
- Captions are required by `Still`: draft from each alt and the paragraph around it, and show Shashwat before shipping. New figures get shown before they go into a post.

## Gotchas (new)

- chrome-devtools screenshots cannot be saved to the scratchpad (outside its workspace roots); take them inline, or under the repo's git-ignored `.superpowers/`.
- A full-page screenshot freezes the mockups' CSS draw-in mid-way; remove the `play` class before judging the finished look.

## Earlier on 2026-12-19: figure frame, draw-in, post type (uncommitted)

What Shashwat decided, each from a side-by-side in the visual companion:

- **Sequence and Flow keep their committed look.** A long restyle toward the shinigami.so reference (bigger type, boxed or column steps, a 3-step cap, a rewritten post) was built and then fully rolled back at his request: he picked the committed version. Do not restyle them again unless he asks.
- **Slower draw-in, on an even curve.** `--duration-figure-draw` 1000ms (was 600), `--figure-step` 160ms (was 60), new `--ease-figure-draw` (`ease.figureDraw`, `cubic-bezier(0.65, 0, 0.35, 1)`; the ease-out drew most of a line in 300ms and read as a fade). Labels fade over 60% of the draw. Solid lines stroke on from their start (`pathLength=1`); dashed lines are uncovered by a `clip-path: inset()` the way they run (`fig-reveal-r/l/d/u`, `direction()` in `FigureSvg.tsx`); each arrowhead lands at 75% of its line's draw instead of at its start.
- **Replay and speed.** `DrawIn` renders Replay and a 0.5x / 1x / 2x toggle (`DRAW_SPEEDS` in `lib/blog/figures/drawIn.ts`, `code-copy` style); picking a speed replays at it through `--figure-speed`, which every draw-in duration and delay divides by. Hidden (not removed) until hydrated; gone under reduced motion.
- **Frame (option "2").** A drawn figure sits in the project cards' shell: `.fig-shell` (GalleryFrame's `rounded-xl border-border-strong bg-elevated p-0.5 sm:p-1`) around `.fig-card` (`rounded-lg bg-card`, the drawing only), with the controls on the shell under the card, then the caption. `Figure` has a `bare` prop so `DrawIn` draws its own card; hand-drawn `<Figure>` keeps `FIGURE_CARD`. Boxes and the text halo now use `--card`.
- **Post type matches the work pages (option "1").** The `.post-prose` size overrides are gone: body is the prose's `text-reading` (14px / 24px), h2 and h3 body size semibold (h2 ruled), and the post title is `work-title` (`app/blogs/[slug]/page.tsx`). Noted in `docs/design-system.md` "Blog posts" and as a dated change in the spec.
- Also uncommitted, from before this session (left as found): build errors name the figure (`where`), the text halo, the draw-in plays by position (`DRAW_ROOT_MARGIN`), `maxActorName`, and media frame tweaks (`components/blog/media/*`, `lib/blog/media.test.ts`).

Verified (2026-12-19, after the last change): `npm test` 104 files, 855 tests pass; `npx tsc --noEmit` clean; `npm run lint` 0 errors (the 16 old warnings); `bash scripts/verify-simplification.sh` passes; `npm run build` passes; both bundle checks pass. The draw-in timing was measured in a real Chrome on a page with the real markup and CSS (line offset and clip over 1s, head opacity from about 750ms). **Not looked at on the real post in a browser**: Shashwat checks visually.

Review: no separate code review this session; the diff is small. Open points worth a look next time:
- The speed buttons call `setSpeed` then `replay()` in the same click; the new `--figure-speed` reaches the DOM on the next render, which should land before the `requestAnimationFrame` that plays. If a speed change ever replays at the old speed, set the variable on the element directly in `replay`.

## Next step

1. Ask Shashwat to look at the nudge post and `/dev/blog-kit` (light and dark, phone width), then whether to commit (one commit for the figure, media and type work is the obvious cut).
2. Then Part 3 of the plan shape: the nudge post is on the kit already; check `drawing-faces-with-code.mdx` and `truffy-agent.mdx` for anything that should become a kit figure or `Still` (none has a `text` diagram or a Markdown image today), and write the Part 3 plan only if there is work. Then Part 4, the `blog-kit` skill (fold in "read a post, find the concepts that need a figure").

Read first, in order: this file, `docs/design-system.md` "Blog posts", `components/blog/figures/DrawIn.tsx`, the "Blog figures and media" block in `app/globals.css`.

## Gotchas learned this session

- Headless Chrome screenshots (`--screenshot`, any `--virtual-time-budget`) freeze CSS transitions; to check an animation, sample `getComputedStyle` over time in a real browser (chrome-devtools MCP).
- A test script that imports the app must live inside the repo (e.g. git-ignored `.cache/`) or Node cannot resolve `react`.
- Shashwat's short messages ("not liking it", "like this", "the previous version") were misread more than once: show the existing versions side by side (git history included) and ask which one before designing anything new. Memory: `editorial-figures-stay-simple`.
- Three figure tests count SVGs; the Replay icon is an SVG, so they count `class="fig-svg` only.

## Part 2 (figures and media): done

Plan `docs/superpowers/plans/2026-12-18-blog-kit-part-2-figures.md`, seven tasks, commits `2c6bdf1` to `2b7719f`.

- `FIGURE_CARD` moved to `components/common/figureCard.ts` (case studies add `mt-2`); `LoopVideo`, `VideoToggle`, `useVideoLoop` moved to `components/media/`.
- `lib/blog/figures/`: marks (`CANVAS` wide 592 / narrow 268, `TEXT` 12 and 13, mono `wrap`), `layoutProblems` (finite, at least 11px, inside the canvas), `drawInStart`, and pure `parse*` / `layout*` for Flow, Sequence, Grid, Bars.
- `components/blog/figures/`: `FigureSvg` (the one renderer), `DrawIn` (client, plays once), `Figure` / `DrawnFigure`, the four kinds and their parts (`Step`, `Message`, `Work`, `Bar`). `components/blog/media/`: `MediaFrame`, `Still`, `Loop`, `Demo`.
- CSS: the "Blog figures and media" block after the post code rules (counters, tones, draw-in, media frame). Tokens `duration.figureDraw` / `--duration-figure-draw` (600ms), `stagger.figure` / `--figure-step` (60ms).
- Registered in `components/common/mdx.tsx`. `/dev/blog-kit` (dev only) renders all of it from `lib/blog/specimen.ts`.

Verified: `npm test` 104 files, 844 tests pass; `npm run lint` 0 errors, the 16 old warnings; `verify-simplification.sh` all pass; `npm run build` passes; both bundle checks pass. `curl` on `/dev/blog-kit`: 200, nine `role="img"` SVGs, six captions (five `figure`, one `image`), no error; the nudge post still 200. **Not yet looked at in a browser.**

Calls made (overrule any; listed in the plan): parts with string attributes instead of JS props (`blockJS` stays on); bad input fails the build; narrow `Sequence` is a transcript; a figure already on screen at load does not replay; `Compare` deferred (no post needs one, `CompareFrame` needs logos); no `Loop`/`Demo` on the specimen (no clip with a matching poster in `public/`).

Next step: write the Part 3 plan (move the three posts onto the kit; the nudge post's two `text` diagrams become a `Sequence` (already written as data in `lib/blog/specimen.ts` and `sequence.test.ts`) and a `Flow` with branches; images become `Still`). Read first: this file, the spec's "Plan shape", `docs/design-system.md` "Blog posts".

# Part 1 notes (kept for reference)


## Where things stand

Part 1 (basics) is done: `docs/superpowers/plans/2026-12-18-blog-kit-part-1-basics.md`, all six tasks committed (`1cee816` to the review-fix commit on top).

- `lib/glyph.ts`: the section glyph hash, shared by `SectionGlyph` and the new `PostGlyph`; `glyphAccent` picks the accent dot (always a lit one).
- `PostGlyph` on the `/blogs` list (from `sm`) and at the top of each post (replaces the `image` banner; `image` feeds only the schema).
- The post `/og` card draws the glyph above the title (`ogUrl({ glyph })`, `OG_VERSION` map: only `post` bumped to 10).
- Code fences: `CodeBlock` head (file from `title="..." href="..."` meta, else the language) and `CopyButton`; site palette for highlighting under `.post-prose`; `output` fences unhighlighted.
- Post type (body `text-lg` / 1.7, title `text-3xl`, h2 `text-xl`, h3 `text-lg`), mono meta line, inline code, mono table heads, footnote markers.
- Footnotes in the right margin from 1280px (`Sidenotes`, `placeNotes`); endnotes below that. The TOC moved to the left (`left-6`), `/coffee` included.
- Docs: `docs/design-system.md` "Blog posts", a CLAUDE.md bullet.

## Verified

- `npm test`: 93 files before Task 5, 752 tests after it, all passing (glyph, seo, codeMeta, clipboard, placeNotes are the new suites).
- `npm run lint`: 0 errors, the same 16 pre-existing warnings as `master`.
- `bash scripts/verify-simplification.sh`: all checks pass. `npm run build`: success. Both bundle checks pass.
- `curl` on the dev server: `/og?...&glyph=building-a-nudge-service` returns a 200 PNG; the nudge post renders seven code heads (SQL, Text, TypeScript); `/coffee` returns 200.
- Not looked at in a browser (Shashwat checks visually). **No post has footnotes yet**, so the margin notes have only the unit-tested placement behind them: add a `[^1]` to a post to see them.

## Review

One whole-branch review (fresh agent) after Task 6. Fixed:
- GFM's "Footnotes" heading lost its `sr-only` class and `id` through the custom `h2` (`createHeading` now keeps a given id and class).
- From 1280px a click on a footnote marker scrolled to the hidden endnotes; a pointer click now stays put (keyboard still follows the link).
- Code blocks took the image gap (32px) once wrapped in a `figure`; they keep the code gap.
- Notes no longer flash at the top for a frame (`useLayoutEffect`), copied notes drop repeated ids, note links are underlined, Copy is not shown for a block with no text source, the hash comment is corrected.

Left open: every Copy button is named just "Copy" (consider "Copy code" or the file name); the `/coffee` TOC on the left and the contrast of `--subtle` comments on the code card need a visual check.

## Calls made in Part 1 (overrule any)

- The og glyph sits above the title, not between title and meta (a two-line title has no meta line under it).
- `post-prose` went on the article in Task 4, not Task 5, so the code styles applied from their own commit.
- From 1280px the endnotes are visually hidden, not removed, so screen readers keep them; the margin copies are `aria-hidden` and their links leave the tab order.
- h2 keeps the prose's ruled `article-heading`; only its size changed.

## Next step

Write the Part 2 (figures) plan from spec sections 3 and 6 (`docs/superpowers/specs/2026-12-18-blog-kit-design.md`), then build it. Read first: this file, the spec, CLAUDE.md's "blog kit" bullet, `docs/design-system.md` "Blog posts". Work lean: build the tasks back to back, run the checks once, one review at the end.

## Gotchas

- `tsc --noEmit` reports two errors in stale `.next/` types for a deleted `app/dev/intro` route; ignore anything under `.next/`.
- `.post-prose` rules are unlayered and sit after the `.prose` block in `app/globals.css`; rhythm overrides need the doubled `.post-prose.prose` to outrank the shared `:is()` selectors.
- The stash `wip on fix/homepage-og-cache-bust ...` is still there; ask Shashwat whether to drop it.
