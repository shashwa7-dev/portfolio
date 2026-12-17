# Handoff: ShopOS case studies

Updated 2026-12-17. Branch `feat/shopos-case-studies`, worktree `/Users/shashwa7/Desktop/personal/.portfolio-shopos-case-studies`, cut from `origin/master` at 0ec0dc6.

## Where things stand

All six tasks of `docs/superpowers/plans/2026-12-17-shopos-case-studies.md` are built, plus the changes he asked for after seeing it. On 2026-12-17 he asked for a full review, a commit and a PR against `master`. Merging is his call.

| Built | Where |
|---|---|
| Copy, lists, media | `lib/caseStudies/` |
| Comparison slider, demo videos | `components/case-study/` |
| Five pages at `/work/shopos/<slug>` | `app/work/[org]/[project]/` |
| The new `/work/shopos` | `app/work/[org]/page.tsx`, `ProductBlock.tsx` |
| Markdown for agents | `lib/caseStudies/markdown.ts`, the two `markdown/route.ts` files, `proxy.ts` |
| Sync | `lib/workData.ts`, `data/agent-memory.md`, `data/cv.md` and its PDF, `llms.txt`, `CLAUDE.md`, sitemap |

## How it was checked

- `npm run lint` (0 errors, the same 16 warnings as master), `npm test` (695 pass), `npm run build`, `./scripts/verify-simplification.sh`: all pass.
- Copy: a throwaway script compared the data with the approved HTML, 94 of 94 strings found.
- On the built site with curl: the org page and all five stories return 200, unknown slugs 404, `Accept: text/markdown` gives markdown for the org page and stories and HTML for Dehidden projects, and the `#sloosh`, `#spacelab` and `#shopos` anchors exist.
- CV PDF: still one page.
- In headless Chrome on the built site: the comparison window's hover, mouse drag, finger drag and keyboard focus; `/work/shopos`, `/work/dehidden`, `/work/copestudio`, a project page, the Sloosh story, Santul, `/projects` and the homepage by screenshot. `/work/shopos` and `/work/dehidden` at phone width too.
- **Not checked:** dark mode, Safari, a real phone. Vitest has no DOM here, so the playback hook has no behaviour test.
- The review was a self-review by the author, not a fresh reviewer.

## Review findings

- Fixed: `/work/constructor/x` with a markdown `Accept` header made the proxy throw (test added).
- Fixed: a video started by hand while mostly off screen kept playing after it scrolled away.
- Left alone: `next start` logs `NoFallbackError` for each unknown `/work/...` slug. The visitor gets a correct 404.

## Next step

1. The illustrations, homepage changes and shelf (below) are built and in the PR. A fresh-eyes review would still help: only the author has reviewed it.
2. Before it goes live: the trimmed `spacelab_execution` clip (see "Decisions to remember"), and Shashwat's look in dark mode, in Safari and on a real phone.
3. Ask before merging.

### Illustrations

**Built on 2026-12-17.** Every story has an isometric figure (the gallery story has two), and the old boxed `diagram` block is gone.

| Story | Figure | Drawing |
|---|---|---|
| `sloosh` | One engine, two doors | `lib/figures/twoDoorPress.ts` |
| `spacelab` | How a Space gets made, and who can make one | `lib/figures/marbleRun.ts` |
| `shared-workspaces` | One card, many brands | `lib/figures/oneCard.ts` |
| `gallery-tiles` | Before an asset is saved | `lib/figures/sizeCheck.ts` |
| `gallery-tiles` | The same page, guessed and measured | `lib/figures/loadWalls.ts` |
| `frontend-tests` | Before anything reaches dev (a new block) | `lib/figures/inspectionLine.ts` |

- Spec, plan and approved sketches: `docs/superpowers/specs/2026-12-17-case-study-illustrations-design.md`, `docs/superpowers/plans/2026-12-17-case-study-illustrations.md`, `docs/superpowers/reference/2026-12-17-case-study-illustrations.html`. He turned down a meter board for `shared-workspaces` and a case with a sliding panel for `spacelab`.
- Playback: `LoopFigure.tsx` and `ChoiceFigure.tsx`, both in `components/case-study/`. Tests: `lib/figures/figures.test.ts`. Vitest has no DOM, so playback itself has no behaviour test.
- To draw one on its own: `npx tsx .superpowers/figures/preview.ts <name>` (git-ignored). The anatomy skill is at `/Users/shashwa7/Desktop/personal/portfolio/.agents/skills/anatomy/`.

- Checked: `npm test`, lint (0 errors), build, both bundle scripts, `verify-simplification.sh`, and the skill's line check on all five. In headless Chrome on the real pages: looping, pausing, the Sloosh chips, reduced motion, dark mode and phone width. Not checked: Safari, a real phone. Each page is 60 to 86 KB gzipped (40 to 56 KB in Brotli), because Next sends the drawing twice, in the HTML and in its data.

**Seamless loops, same day.** He approved the belt (labelled "feature branch" and "dev branch"), the card, the marble run with its loose pipe and a visible check, and pins on the machine for Sloosh. For the gallery he asked for both ideas: the size check with `@shop-os/media-meta`, then the guessed and measured walls as the result. Both are in the story, and the old print bench and its stepped player are deleted.

### Homepage and shelf, same day

- His title is "Frontend / design engineer" everywhere the site states it ("Frontend / Design Engineer" in metadata). The CV's header line says it too, and the PDF is re-rendered. The questions, Truffy's memory and llms.txt say he is open to senior frontend, design engineer and full-stack roles, plus freelance and consulting.
- `/shelf` is one row per item (see "The shelf" in `CLAUDE.md`), with his new playlist.
- The round portrait shows his face with his shoulders and chest; a tighter crop was too much for him (`components/home/Reading.module.css`).

Servers: `npm run dev -- -p 3005`; for a phone, `npm run build` then `npx next start -p 3006`.

## Open decisions for Shashwat

- The CV's opening paragraph also lost "built end to end". He had approved only the bullet.
- Spacelab's two videos show on the org page and again in its story, after "My part".
- The homepage's Sloosh preview still links to `/work/shopos#sloosh`, not to the case study.

He was asked about these and did not pick any, so they stay as they are.

## Decisions to remember

- Credit: Sloosh and Spacelab were team calls ("we"). The shared workspace, gallery tiles and the frontend tests are his end to end.
- He renamed "Payer and shared workspaces" to "Shared workspace" in the list and the diagram (2026-12-17). The approved HTML still has the old name.
- No impact numbers on the pages. The customer brands stay in Truffy and the CV only. Higgsfield is named once.
- The Sloosh block on `/work/shopos` shows the homepage's walkthrough clip. The comparisons are only in the Sloosh case study (his call).
- The two home screenshots in the Sloosh story are one slider too (`CompareStills`, sharing `CompareFrame` with the videos' `CompareSlider`), his call.
- All work pages now share ShopOS's type and spacing, at his request (`docs/design-system.md`, "Work pages"; `lib/workType.test.ts`). This also reaches `/project/<slug>`, which shares the project layout.
- `/work/dehidden` is now a grid of its nine projects and nothing below it, at his request: the write-ups repeated the project pages (the cards are the homepage's, one shared `components/project/ProjectCard.tsx`, which `/projects` uses too). Cope.Studio keeps its short log.
- The org page was restyled after he saw it (spec, "Restyle of the org page"): line drawings instead of cards, one label style, all text open. The short sentences under the titles are drafts he has seen in the mockup.
- Open: about 2 to 3 seconds into `spacelab_execution` a Mac file window shows his file names. He was told; a trimmed clip would come from him.
- The slider's videos loop at full length, unsynced, on purpose.
- The nudge post stays employer-free; the ShopOS page links to it.

## Gotchas

- No browser automation: he verifies visually himself.
- The videos are on Cloudinary (Shashwat replaced the first ImageKit links on 2026-12-17). Each URL carries a version number, so a replaced video needs its new URL in `lib/caseStudies/media.ts` and a new still in `public/work/shopos/posters/`, made with ffmpeg.
- A new case study needs its slug in `lib/caseStudies/slugs.ts` too, or it has no markdown version. A test catches it.
- The main checkout has uncommitted files from other work, and older copies of this handoff, the plan and the spec. This branch's copies are the current ones.
