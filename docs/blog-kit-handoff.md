# Blog kit handoff

Updated 2026-12-19 (late). Branch `feat/blog-kit`, not pushed. Everything is committed; last commit is this handoff.

## Start here (next session)

**Open from the last session (2026-12-19, after the code theme), in this order:**

1. **Nudge playground for `building-a-nudge-service.mdx`** (Shashwat, 2026-12-19; replaces the GIF idea, which he stopped). Small interactive React demos of each kind of nudge that a reader can play with inside the post, **rebuilt in the site's own design**: no Sloosh branding, names, logos or copy, so the post stays employer-free (memory `nudge-service-article`). "We worked on it, so we can use the real work as the reference, but make our own components."
   - **Start with `superpowers:brainstorming`** (it is a feature, not a tweak), then mockups in the visual companion before code (memory `show-visual-options-first`).
   - **Scope (Shashwat, 2026-12-19, final): keep it simple.** The reader sees every kind of nudge (banner, toast, floating card, centre dialog, badge, gate) with one simple interaction each (show it, dismiss it). No engine controls and no decision readout: he asked for that once, then took it back as overcomplicated. Take the Sloosh code as the reference and turn it into our own components in the site's design; copy no assets, names or copy from that repo.
   - **Reference source** (read, don't copy): `~/Desktop/work-shopos/shopos-ui/apps/sloosh/modules/nudges/` (`contract.ts`, `catalog.ts`, `presentation.ts`, `config.ts`, `components/`), `apps/sloosh/components/nudges/` (feature card, credit nudges, limited offer, all-runs-used, credits unlocked), `apps/sloosh/components/gating/` (gating, feature gate, credit gate, canvas limit, premium wall), `apps/sloosh/components/announcements/` (the announcement bar and its rotation). Design spec: `shopos-ui/docs/superpowers/specs/2026-06-26-nudge-components-design.md` (five patterns: `home_banner`, `toast` inline and card, `slide_out`, `badge`, and a pure `NudgeRenderer`). Pacing: `apps/shopos-pro/modules/nudges/PACING-DESIGN.md`. The live dev gallery, for looking only: `http://localhost:3100/dev/nudge-gallery` (he runs it).
   - **Fit with the kit:** a post can only use components registered in `components/common/mdx.tsx` with string attributes (`blockJS` stays on), so it would be one client component, e.g. `<NudgePlayground />`, lazy-loaded so the post stays light. Tactile `Button`, Phosphor icons from `/ssr`, tokens only (C38), motion tokens from `lib/motionVariants.ts`, reduced motion respected, keyboard and screen-reader friendly. The blog-kit skill and `docs/design-system.md` need a line for it.
   - **Mockup made (2026-12-19), not yet reviewed:** companion screen `nudge-playground.html`: six buttons over a pretend app window ("Workspace"); top banner (rotates three messages, holds on hover), toast (5s drain bar, Top up), floating card (bottom right), centre dialog (focus trapped, Escape and backdrop close), badge (dot on the bell, "New" on a nav item), gate ("You're out of credits", also opened by the window's Generate). Calls to confirm: the gate has no close button (Not now, Escape, backdrop); a nudge's main button closes it; the caption echoes "dismissal sticks".
   - **Motion pass (2026-12-19):** `nudge-playground-v2.html` ports each nudge's real Sloosh motion, judged by the emil-design-eng skill, with "Motion notes" at the bottom: every exit ease-out and faster than the entrance; banner 300 in / 200 out, 7s rotation that pauses keeping the time left (shine, glint, bouncy text and spinning X dropped); toast 240 / 150, hides after 4s, no countdown bar; floating card rises 8px; dialog and gate scale from 0.95 with a backdrop fade, 200 in / 150 out; badge dot instant, tag fades. Buttons keep the site's 1px press (not the skill's 0.97). **Approved by Shashwat ("looks good", 2026-12-19).** Being built into the post (as `<NudgePlayground caption="..." />`, a client component registered in `components/common/mdx.tsx`, in the figure frame, tokens only, motion tokens in `lib/motionVariants.ts`, skill and docs updated, also on `/dev/blog-kit`). If the session ended before it was checked and committed: run the full checks, look at `git diff`, then ask him to commit.
   - **Layout rework (2026-12-19, after the build):** he found the built playground too cluttered. Options in `nudge-layout.html` (A segmented control, B stepper, C phone plus list); **he picked B, the stepper** (play/replay, back, next, "02 / 06 Toast"), with a plain window (header plus canvas, no sidebar, tiles or meter). The top banner gets the product's phone treatment: below about 480px (container query) a compact rounded tinted card (icon, short title, action, ×) with story-style segment bars, the current one filling over 7s; on wide windows the slim bar with dots, the current dot a filling pill. Mockup `nudge-layout-v2.html` (banner opens on load; hover or keyboard focus holds the rotation; reduced motion keeps rotating but shows the segment full). Controls: options in `stepper-controls.html`; **he picked B, the centred player** (the nudge's name, six tappable steps with the current one in spearmint, back and next either side of a larger ink Play/Replay; 44px targets on phones). Then rework `components/blog/figures/nudge/Playground.tsx` and the CSS block to match. The built version is uncommitted in the working tree.
   - **Reworked to B (2026-12-19), uncommitted:** plain window, new banner, centred player; `lib/blog/nudgeSteps.ts` (+ tests); two additive round sizes on the shared `Button` (`icon-round` 36px, `icon-round-lg` 44px, 44 and 52px on coarse pointers). Nothing opens on load (Play first); Replay waits 200ms for the exit. Checks: 914 tests, lint 0 errors, verify, build and both bundle checks pass. Waiting for his look, then commit.
   - **Player reworked again (2026-12-19), uncommitted:** a slideshow plus one slim row, after four rounds of his asks (pill with arrows and a pause; then controls right and timeline at the bottom; then info back in a fixed two-line block; then "remove controls ctas completely"). The six play in turn while in view (6s dwell, `duration.nudgeDwell` / `--duration-nudge-dwell`); hover or keyboard focus in the figure, off screen and a hidden tab hold it; choosing a step on the timeline stops it until the figure leaves the view and comes back; reduced motion never plays it. The slideshow never moves focus, traps it, sets `aria-modal` or speaks (`lib/blog/slideshow.ts` + tests). The row (48px): count, name and a short line on what the kind does, left-aligned in a fixed two-line block (no layout shift); a 2px timeline of six "Show <kind>" buttons along its bottom. No buttons in the row; the shared `Button` is back as at HEAD (`icon-round` sizes removed). Checked by a CDP script in the session scratchpad. Waiting for his look, then commit.
   - **Final shape and review (2026-12-19):** no player buttons; a two-line footer (count column, name, description) over a 2px six-segment timeline; a 6s slideshow (hover or focus holds it, a segment click stops it until the figure re-enters the view, reduced motion never plays). A review found 2 important bugs (toast takeover skipped its own timer and announcement; re-entering the view stripped a reader's modal of its trap) and 3 minor ones (a hold inside the 200ms gap reopened the last nudge, focus return without a fallback, the toast read twice); all fixed, then a re-check caught one regression (resume blocked by a focused segment), also fixed. Checks: 924 tests, tsc, lint 0 errors, verify, build and both bundle checks pass. Committed and opened as a PR into master.
   - Leftovers from the GIF attempt (safe to delete): `.cache/gifs/` (a small CDP driver `cdp.mjs` and `record.mjs`; Chrome was stopped).
2. **Post thumbnails: parked by Shashwat ("skip it for now", 2026-12-19).** A second round exists: companion screen `thumbs-v2.html` (generated by `.cache/thumbs/companion.mjs`; drawings in `.cache/thumbs/draw.ts`, the first round in `draw.v1.ts`): nudge N1 app window with a banner and a toast card, N2 phone with a notification; assistant M1 chat window with an envelope leaving it, M2 laptop with an envelope rising out of the screen; the plotter (faces) unchanged. Recommended N1 and M2; no pick yet. The first round (card file, mailbox) "did not make sense" to him. Details of the first round follow. Three minimal isometric drawings in the ShopOS figure style, one spearmint part each: a card file with the picked card raised (nudge post), a pen plotter finishing a smiley face (drawing-faces), a desk mailbox with a letter in the slot and the flag up (Truffy). Draft: `.cache/thumbs/draw.ts` (git-ignored; `npx tsx .cache/thumbs/draw.ts` writes `out.json`; CSS in `.cache/thumbs/art.css` + `extra.css`, the case-study `Figure.module.css` flattened plus a static `.f-lit[data-lit]` and `.f-drawn`). Companion screen `thumbs.html` (glyph vs drawing, light and dark, the `/blogs` list at 96px). If he approves: they replace `PostGlyph` on `/blogs`, the post top and the `/og` card (satori: inline colours, no CSS variables), per post by slug, with the glyph kept as the fallback for a post with no drawing; move the drawings into `lib/figures/` (or `lib/blog/thumbs/`) with a test like `figures.test.ts`; update CLAUDE.md's blog-kit bullet ("Every post's thumbnail is its glyph"), `docs/design-system.md` and the skill.
3. **The `anatomy` skill** was installed this session (`npx skills add https://github.com/wheresryan22/anatomy --skill anatomy`), into `.claude/skills/anatomy/` (27 MB, 25 MB of it `examples/`), and `skills-lock.json` changed (anatomy added; the installer also rewrote the file to version 2 and re-hashed `emil-design-eng`). **Uncommitted: ask whether to commit it** (or git-ignore `examples/`). Its publish script pushes to a public gallery: never run it without his yes.
4. Then the merge of `feat/blog-kit` (local merge or PR: he has not picked).

Servers left running: the dev server on port 3001 and the visual companion (`.superpowers/brainstorm/1504-1797666782`, port 51220).

**Earlier list (done):**


All four parts are built. Left before merging:

1. ~~One whole-branch review~~ done 2026-12-19 (see "whole-branch review" below).
2. Then `superpowers:finishing-a-development-branch`.

Read first, in order: this section, `docs/superpowers/plans/2026-12-19-blog-kit-part-4-skill.md`, `.claude/skills/blog-kit/SKILL.md`.

## Session 2026-12-19 (last): code theme

Picked by Shashwat from mockups in the companion (`code-theme.html`, then `code-font.html`): code in a post takes JetBrains' colour roles tuned to the site (keywords `--signal`, strings terracotta, numbers and constants ink-blue, properties plum, punctuation and comments receding; dark values too; each at least 5:1 on its card), set in **Fira Code** with ligatures, posts only (his call: not site-wide; heads, figures and the rest keep Plex Mono). Built in the `.post-prose` block of `app/globals.css` and `lib/blog/codeFont.ts` (next/font, `--font-code` on the article in the post page and `/dev/blog-kit`). The spec, `docs/design-system.md` and the skill record it as the one exception to one-accent for code.

Verified: `npm test` 896 pass; `tsc` clean; lint 0 errors; verify all pass; build passes; both bundle checks pass. In the build, Fira Code's Latin file is preloaded on post pages only (not `/`, `/blogs`, `/work/shopos`), and the article carries the font variable. Fira Code has no italic, so comments are a synthesised slant (as in the mockup). Verify C04 bans `JetBrains_Mono`, so that font was never an option.

## Session 2026-12-19 (last): whole-branch review

One whole-branch review (fresh agent, 578eec1..52b7e4e): no critical issues, "ready with fixes". Fixed (uncommitted until Shashwat OKs):
- `languageLabel` had no `javascript`, `typescript` or `env`, so 10 of the 16 fences in the drawing-faces and Truffy posts said "Text". Added; `codeMeta.test.ts` now fails if any language a post's fences use has no label.
- A fence with no language was highlighted (the paint-order list painted "in" as a keyword), though the skill says it is plain text. `remarkCodeMeta` now gives it `lang = "text"`; tested.
- `CANVAS.minRender` predated `.fig-shell`: now 543 (wide) and 262 (narrow), border and padding taken off. All figures still pass `layoutProblems`.
- `parseFlow` rejects a copy named twice (it gave duplicate React keys); the misnamed `seo.test.ts` case is renamed.
- The winning table cell: spec section 5 allowed an accent cell, the skill said bold, and nothing drew either. Shashwat picked the accent from a side-by-side (companion screen `winning-cell.html`): a bold cell (`**70%**`) is `--signal` (`.post-prose td strong`), one per table. The drawing-faces post's 70% is marked. Skill, `docs/design-system.md` and the spec say so.

Verified after the fixes: `npm test` 896 pass; `tsc` clean; lint 0 errors (the 16 old warnings); verify all pass; `npm run build` passes; both bundle checks pass. In the built HTML: drawing-faces shows JavaScript heads and its bare fence is `language-text` with no highlight spans; Truffy shows TypeScript (3) and Env (1).

Left open:
- C38: "Fixed in PR: #123" (a colon before it) is a false positive; a hex inside a JS template literal and `hsl()` / `rgb()` literals are missed; the awk fence toggle ignores fence length; a broken pipeline reads as 0 (PASS). Low risk today.
- Every Copy is "Copy" and every Replay is "Replay"; an `aria-label` naming the figure or file would fix both.


## Session 2026-12-19 (later still): Part 4, the skill and C38

Plan `docs/superpowers/plans/2026-12-19-blog-kit-part-4-skill.md`. Commits `707d62c` (the plan) to the handoff commit.

- **C38** (`scripts/verify-simplification.sh`): no hex colour used as paint (right after a quote, `=` or `:`) and no `text-[Npx]` in posts (fenced code skipped), `components/blog` or `lib/blog` (tests skipped). Anchor hrefs are cut out before matching. Seen failing with exactly 3 on two probe files (the colour beside an anchor caught; anchors, "PR #123", inline code and the fence left alone), passing after they were deleted.
- **The skill** (`.claude/skills/blog-kit/SKILL.md`): which piece for which idea, how each is written, captions and alt, the limits table, paint, the audit workflow (report candidates with draft MDX and captions, change nothing until Shashwat picks), failure modes, verify. It points at `lib/blog/posts.test.ts` and does not repeat it.
- **Drift test** (`lib/blog/skill.test.ts`): the skill names every kit component imported into `components/common/mdx.tsx`, and its limits rows match `FLOW_LIMITS`, `SEQ_LIMITS`, `GRID_LIMITS`, `BARS_LIMITS`. Seen failing (no file), then passing.
- **Docs:** the CLAUDE.md blog-kit bullet and `docs/design-system.md` "Blog posts" name the skill and C38.
- **Dry run** (Task 3): a fresh agent audited the drawing-faces post with only the skill and changed nothing. Its gaps were fixed in the skill: tables (data tables that read well may stay), fences with no language (shown as text, never a diagram), lists longer than a Flow allows, the hand-drawn `Figure` (`aria-label`, `--destructive` only for what went wrong), Grid not for failures, `title` and `href` both optional, and the audit also flags rule breaks already in the post and marks candidates that need a new asset.
- **Open for Shashwat** (from the dry run, not acted on): `unit="%"` in `Bars` renders "70 %" with a space; the agent proposed figures for the drawing-faces post (a six-pass Flow for the paint order, Bars for the presentation table), but Part 3 settled that post, so nothing changed; it also read the picker caption as describing the picture, though he approved it in Part 3.
- Deviation from the plan: its Step 2 expected the rest of the script to pass with the probes in; C01 also caught the `.tsx` probe's `text-[13px]` (it already covers `.tsx`), which is right.

## Session 2026-12-19 (late): Part 3, the posts on the kit

Plan `docs/superpowers/plans/2026-12-19-blog-kit-part-3-posts.md`. Commits `47da3cc` to this handoff.

- **Seen on the dev server** (Chrome, 1440 and 390, light and dark): Flow, Sequence and the nudge post's Figure 2 looked right. Two Flow faults, side by side only, both fixed at Shashwat's OK (`47da3cc`): a join drew the main rail between the fork and join bars, so it read as a box (`.flow-carry` is now only the stub from the join bar to the next step, drawn with the join); a lane that ends early had its end dot level with the longest lane's (only `data-fork="join"` stretches lanes now). Re-checked in the browser after the fix.
- **Truffy post** (`3bd79f9`): the step table is a Flow (`/api/chat`, then "a question": Gemini, stream; "an email": collect, validate, preview, rate check, send, accent on send). Its title says "The assistant", since the post never names Truffy. Two captioned `Still`s.
- **Drawing-faces post**: three captioned `Still`s. No Flow for "Deciding and drawing are separate" (Shashwat: not needed).
- **Captions**: approved by Shashwat as drafted (table in the plan's Task 1).
- **Guard**: `lib/blog/posts.test.ts` fails on a bare `<Image`, a `text` fence, or a `Still` whose caption is empty or equals its alt. Seen failing on the pre-change posts, passing after.
- `/dev/blog-kit`'s Truffy Flow matches the post. The `truffy` fixture in `flow.test.ts` stays the spec's three-step version (its draw orders are pinned there).

Verified: `npm test` 888 pass; `npx tsc --noEmit` clean; `npm run lint` 0 errors (the 16 old warnings); `bash scripts/verify-simplification.sh` all pass; `npm run build` passes; both bundle checks pass; `curl` 200 on both posts (1 `fig-shell` and 3 figcaptions on Truffy, 3 figcaptions on drawing-faces).

Open, for a later look: under the draw-in, the join's stub and bar start together, so the stub begins before the bar reaches it (a few frames; delay it if it shows). The 1200 x 1500 portrait still is about 800px tall in the column; Shashwat did not object.

## Session 2026-12-19 (night): Flow steps, the frame, built

Plan `docs/superpowers/plans/2026-12-19-flow-steps.md`. Commits `9b34b96` (the day's earlier figure work, committed with his OK) to `30bc160`, then this handoff.

- **Decided:** Flow is HTML, not SVG (Shashwat, 2026-12-19). Recorded in the spec.
- **Flow** (`d1f635c`): an ordered list down a numbered rail; `copies` chips, a red `fails` note, one fork of 2 or 3 `Lane`s that end (a dot) or join (a main step after them; "after A or B" while stacked). Lanes sit side by side from a 33rem card (two) or 49rem (three), stacked otherwise; `parseFlow` bakes in both draw orders and the container query picks one. Every word is capped at 22 characters (`FLOW_LIMITS.maxWord`) so nothing breaks inside a word. `branch` is gone. `Lane` is registered in `components/common/mdx.tsx`.
- **Card** (`aeea965`, then `0706517`): first built as one surface per the spec, then, at Shashwat's request, back to the project cards' frame: `.fig-shell` (`GalleryFrame`'s grey) around a white `.fig-card`, with the foot on the shell (a count from the data, Replay, speed). Counts: `flowCount`, `sequenceCount`, `gridCount`, `barsCount`, `plural` in `parse.ts`. The speed fix from the old open point is in: `replay(speed)` writes `--figure-speed` itself.
- **Code fences** (`30bc160`): the same frame, the head with Copy on the shell above a white `.code-card`; an `output` fence has no white card.
- **Captions:** "FIGURE 2" in small uppercase mono, no colon, caption in sans at the same size (`text-xs`).
- **Posts:** the nudge post's Figure 2 has one `NudgeSlot` with `copies` and a reworded note ("one per placement; each picks the highest priority nudge for its name"): **show Shashwat**. `/dev/blog-kit` has three Flows (plain with copies and fails, Truffy's fork that ends, a cache fork that joins).
- **Docs:** `docs/design-system.md` "Blog posts", the CLAUDE.md blog-kit bullet, a dated note in the 2026-12-18 spec.

Verified (quick check, at Shashwat's request no review and no build this time; memory `lean-plan-execution`): `npm test` 876 pass; `npx tsc --noEmit` clean; `npm run lint` 0 errors (the 16 old warnings); `bash scripts/verify-simplification.sh` all pass. `curl` on the dev server: the nudge post and `/dev/blog-kit` 200, 6 `fig-shell` on the specimen, 5 `code-card` on the post. **Not run:** `npm run build` and the two bundle checks; run them before merging.

Open, for a later look: the Flow tests check markup and CSS text, not geometry, so the side-by-side fork and join bars (their `calc()` widths) are unproven until seen; `display: contents` on `.flow-lane` (a plain `div`, so no semantics lost).

## Part 3 scope (found 2026-12-19, done the same day)

- Truffy post (`truffy-agent.mdx`): two `<Image>` become `<Still>` with captions; the five-step table becomes a `Flow` with a fork (question to Gemini, email through collect, validate, preview, rate check, send), which needs the lanes from the new spec.
- Drawing-faces post (`drawing-faces-with-code.mdx`): three `<Image>` become `<Still>` with captions. Keep the paint-order list and the presentation table as they are. Optional: a `Flow` for "Deciding and drawing are separate"; Shashwat has not answered whether he wants it.
- Captions are required by `Still`: draft from each alt and the paragraph around it, and show Shashwat before shipping. New figures get shown before they go into a post.

## Gotchas (new)

- chrome-devtools screenshots cannot be saved to the scratchpad (outside its workspace roots); take them inline, or under the repo's git-ignored `.superpowers/`.
- A full-page screenshot freezes the mockups' CSS draw-in mid-way; remove the `play` class before judging the finished look.

## Earlier on 2026-12-19: figure frame, draw-in, post type (committed in 9b34b96)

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

## Next step (from the morning, superseded by "Start here")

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

## Next step (from the morning, superseded by "Start here")

Write the Part 2 (figures) plan from spec sections 3 and 6 (`docs/superpowers/specs/2026-12-18-blog-kit-design.md`), then build it. Read first: this file, the spec, CLAUDE.md's "blog kit" bullet, `docs/design-system.md` "Blog posts". Work lean: build the tasks back to back, run the checks once, one review at the end.

## Gotchas

- `tsc --noEmit` reports two errors in stale `.next/` types for a deleted `app/dev/intro` route; ignore anything under `.next/`.
- `.post-prose` rules are unlayered and sit after the `.prose` block in `app/globals.css`; rhythm overrides need the doubled `.post-prose.prose` to outrank the shared `:is()` selectors.
- The stash `wip on fix/homepage-og-cache-bust ...` is still there; ask Shashwat whether to drop it.
