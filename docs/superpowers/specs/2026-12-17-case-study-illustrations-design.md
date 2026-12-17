# Case study illustrations: design

Date: 2026-12-17. Status: approved by Shashwat, on the condition of one audit by Claude. The audit's five fixes are in the text and listed at the end.
Branch: `feat/shopos-case-studies`. Follows `2026-12-17-shopos-case-studies-design.md`.

Approved sketches (open in a browser): `docs/superpowers/reference/2026-12-17-case-study-illustrations.html`. They settle the object, the composition and what moves. They are rough on purpose: the finish comes from the anatomy skill's rules.

## Why

Four of the five ShopOS stories carry a boxed two-column diagram that repeats the text beside it. Shashwat asked for real illustrations wherever a drawing explains the story better, made with the anatomy skill (isometric drawings of real machines whose working is the idea).

## Goals

- One figure per story. Someone who only looks at the figure gets the story's main decision.
- Quiet and minimal, and clearly part of this site: paper tones, one spearmint accent, the same plain panel as the case study thumbnails.
- Everything in a figure is true to its story.

## Non-goals and anti-goals

- No impact numbers, and no invented values on dials, labels or captions.
- No bordered plate, `Fig n`, uppercase mono labels or hint text, which the skill adds by default.
- No WebGL, no turning 3D, no sound.
- The thumbnails on `/work/shopos` (`StudyDrawing.tsx`) stay as they are.
- Not posted to the skill's community gallery.

## The five figures, in build order

| # | Story | Object | What moves, and what it means |
|---|---|---|---|
| 1 | `gallery-tiles` | **Print bench.** A measuring bed with two jaws, a gauge, a tray of waiting prints, and a wall of empty frames behind. | A print that has its size goes straight past. One without it is measured: the jaws close on its edges, its label fills in, and its frame on the wall changes from a dashed guess to the print's exact shape. |
| 2 | `spacelab` | **Marble run.** A dotted pegboard (the canvas) with blocks joined by pipes, spare blocks in a tray, and a small panel with three fields and one button. | A loose pipe lights up and the button stays dead: the check before publishing. Once it's seated, the button sends a marble through, block by block, until the picture appears. |
| 3 | `shared-workspaces` | **One card, one reader.** A large payment card with a dollar sign stands in a single reader, wired to four small shops. | A shop spends: its wire lights and its own receipt rises. The card never moves. |
| 4 | `sloosh` | **Press with a drive at each end.** One button and a picture to copy on the left; sliders, knobs and patch cables on the right. | Either drive turns the same press, and the same print comes out. |
| 5 | `frontend-tests` | **Inspection line.** A belt, three probes, a gate, and a platform for dev. | The probes check a merge and the gate opens. The next one fails a probe, and the gate stays shut. |

## Words

Titles stay above the figure. The line under it changes with each step. The caption is always there, and carries what the old boxes said. New copy, approved:

**1. Before an asset is saved**
- Steps: "This one has its size, so it's saved as it is." / "No size on this one, so its tile is a guess." / "Measured, then saved. The tile is the right shape."
- Caption: "Every asset is checked before it's saved. If its width and height are missing, the package measures it. Old assets were backfilled once."

**2. How a Space gets made, and who can make one**
- Steps: "Whoever builds a Space sees a graph." / "Something's loose, and you're told where." / "It passes the check, so it can be published." / "Whoever runs it sees a simple form."
- Caption: "Before, the team added each field by hand, and mistakes showed up later as broken forms. Now anyone can build a Space, and it's checked before it's published."

**3. One card, many brands** (was "Two ways to get there")
- Steps: "The payer holds the subscription." / "A brand spends, and it's recorded against that brand." / "Another brand spends on the same plan." / "Every brand has its own record, and there's one bill."
- Caption: "The link is one field on the login token, checked once at the top. The other way was projects: a new layer that every service down the line would have to learn."

**4. One engine, two doors**
- Steps: "Recreate: see something you like and swap in your photo." / "Create your own: start in Studio, or on the Spacelab canvas."
- Caption: "Recreate is for anyone, with no setup. Create your own is for people who want control. Same models, same workflows, same output quality."

**5. Before anything reaches dev** (new, placed after the "What I did" paragraph)
- Steps: "A feature branch is on its way into dev." / "Spaces, the canvas and chat all pass, so it goes in." / "This one breaks the chat, so it stops here."
- Caption: "Playwright drives the app in a real browser, and GitHub Actions runs it on every merge into dev."

## Behaviour

Changed on 2026-12-17 after he used them: a press nobody knows about left readers clueless.

- **A process loops**, on one clock and with no seam, while at least half of the card is on screen. It carries the demo videos' round pause button; a pause freezes every part, and outlives scrolling away and back.
  - Inspection line: branches leave a box marked "feature branch". One passes and goes into "dev branch"; the next fails chat, turns red, is pushed off the belt and drops into a bin.
  - Marble run: a pipe comes loose, a plate says "1 loose pipe" in red and the result has no input; seated, it says "Check passed". Then balls run from every input.
  - One card: the shops spend in turn, each on its own clock.
  - Gallery, two drawings (this replaced the print bench). Size check: an asset that has its size raises a flag and passes the package untouched; one without is stopped, `@shop-os/media-meta` (the package's real name, on the sign) closes on it, and it's saved with its size. Walls, as the result: the same page loads with guessed tiles, which jump, and with measured ones, which don't.
- **A choice says so.** The press waits for the reader: a labelled pin stands on each door, with "Press a door on the machine" under the drawing (his pick of three layouts). The unpicked pin's dot pulses three times until one is used.
- Under reduced motion nothing starts on its own, and the pause button plays the steps without the movement.
- The drawing is an image with its description, the steps are also a list for screen readers, and a picked choice is announced. The lines hold their place, so the page never jumps.
- Light and dark both ship. Colours come from the site's tokens; the accent is `--signal`.
- Without JavaScript the server's drawing is the last step, finished.
- It must read at 390px wide with no sideways scroll.

## How it's built

**Approaches considered**
- **(A) Server-rendered drawings with one small client component. Chosen.** The geometry runs on the server, so the page arrives with the drawing in it and no geometry code reaches the browser unless a moving part needs it. It follows the theme with no extra work, and works without JavaScript.
- **(B) The skill's standalone HTML pages in iframes.** The least work, but they can't follow the site's theme or fonts, and they're poor for keyboard and screen reader users.
- **(C) Pre-rendered images or video.** The lightest to run, but two files per theme, soft when zoomed, and no stepping.

The technical choice was Claude's call. Shashwat chose the objects.

**Parts**
- `lib/iso/`: the parts of the anatomy kit these figures use, with its MIT licence beside them, as the card engine's is.
- `lib/figures/`: one pure module per figure. Each returns an SVG string, which is lighter to send than React elements, and stores every part's poses on the part.
- `components/case-study/FigureFrame.tsx`: the shared title, step line and caption. `LoopFigure.tsx` plays the processes, `ChoiceFigure.tsx` the press.
- `lib/caseStudies/types.ts`: a `figure` block (`figure`, `title`, `steps`, `caption`, `alt`) replaces `diagram`. Once all five are in, the `diagram` type and its rendering go.
- `lib/caseStudies/markdown.ts`: prints the title, steps and caption, so agents get the same story.
- Motion timings are named tokens in `lib/motionVariants.ts`, mirrored in `app/globals.css`.

**Weight.** Only a story's own page pays for its figure. The sketches are 10 to 16 KB gzipped; a finished figure should add no more than about 60 KB gzipped to its page (Claude's budget), and nothing to the homepage or `/work/shopos`.

**Quality bar.** The skill's "Figure" size: 40 to 80 parts each, `references/verify.md` followed, its line check at 0. The marble run is laid out so no two pipes cross, and every joint is checked at 4x, instead of the skill's geometry audit, which exists for crossing pipes.

## Order of work

1. The shared pieces and the print bench, finished. **Stop and show Shashwat on the real page.** His notes set the finish for the rest.
2. The marble run, then the card.
3. The press, then the inspection line.
4. Remove `diagram`; update `docs/design-system.md`, `CLAUDE.md` and the handoff.

A story keeps its old diagram until its figure is ready, so the branch can ship at any point.

## Done means

`npm run lint`, `npm test`, `npm run build` and `scripts/verify-simplification.sh` pass. Tests cover every story having a figure with steps, a caption and a description, no em-dashes in them, and the markdown output. Shashwat checks both themes, Safari and a phone himself. Headless captures of the figures on their own are part of the skill's checks and are used while drawing.

## Left to the builder

- The exact parts list, sizes and camera of each figure, starting from the sketches.
- Which moving parts are rebuilt each frame and which are only moved.
- `data/agent-memory.md` needs no change: no fact about Shashwat changes.

## Audit, 2026-12-17

1. "One card for every brand" could read as a card each: now "One card, many brands".
2. The description is attached to the button.
3. Without JavaScript, and on the server, the figure shows its last step.
4. Drawings are SVG strings in `lib/figures/`, not React elements.
5. No crossing pipes, so no geometry audit.
