# Handoff: homepage cards, fonts and playable timeline

Written 2026-12-22. **Built the same day on branch `feat/home-cards`, not committed: waiting for Shashwat to look and listen.** Plan: `docs/superpowers/plans/2026-12-22-home-cards.md`. The sections below are the design as handed over; the build differs in these ways:

- The tune handles any number of years. The timeline gains a sixth on 1 January 2027, and the mockup's was written for exactly 60 months. Five years play the approved melody note for note (`lib/homepage/tune.test.ts`).
- A logo's hover, focus or tap still opens its tooltip with all its milestones. The old tooltip for moving along the dots is gone: the line under the timeline names that month instead.
- Hover stays silent while the dock player is on; a click on the timeline pauses the dock.
- Cakra is gone (his pick after the build). Instrument Serif takes its places: section titles on the homepage, `/shelf`, `/swoopy` and `/cv`, stat numbers, timeline years and the footer's Site links.
- The play hint is a tooltip on the timeline, shown once a visit, not a line under it. The cursor there is a sketched paper boat (`scripts/timeline-cursor.mjs`).
- The whole card is clickable. The mockup's picture covered its link.
- Spacelab's line is now "Build AI workflows with all the latest models."
- Dehidden's cards keep their partner marks; side projects have none.

Still for Shashwat: the sound, and the tones given to the eleven projects that had none.

## Start here

1. Read this file.
2. Start the mockup and look at it, phone width included: `node mockups/home-work/src/serve.mjs`, then http://localhost:4173. It is the reference. Where this file and the mockup disagree, the mockup wins.
3. Create a branch from `master` (suggested: `feat/home-cards`), write a short plan (superpowers:writing-plans), then build in the order under "Build order".

Rules for this work: do not commit or push until Shashwat has seen it and says so; no Claude credit in git; he does the visual check himself, so keep the script gates; no em-dashes in copy.

## Where things stand

- Branch `master` at `291db55`. No site code has changed. Baseline that day: `npm test` 924 pass (110 files), `npx tsc --noEmit` clean, `bash scripts/verify-simplification.sh` all pass. `npm run lint` and `npm run build` were not run.
- Uncommitted: `docs/homepage-cards-handoff.md` (this file), the pointer line in `docs/HANDOFF.md`, `mockups/`, `taste/`. Whether `mockups/` and `taste/` belong in git is Shashwat's call.
- `mockups/home-work/index.html` is generated. Edit `src/build.py`, `src/tune.css` or `src/tune.js`, then run `python3 -I mockups/home-work/src/build.py` (checked: rebuilds the same file byte for byte).
- `mockups/home-score/` is the first concept. Rejected as too different. Do not build it.

## Final decisions

### Ambient cards
- Each card is a coloured surface with two soft glows (its own hue and a neighbour hue), brighter on hover, tuned per theme. Values: `extra` in `src/build.py` (`--l0/--c0/--l1/--l2/--c1`, `--rim`, per-colour overrides).
- **Work:** Sloosh wide on top; CB × Polygon NFT and Spacelab side by side below. The three org rows stay underneath. **Projects:** Swoopy, Santul, Kiryouku in three columns.
- Colours: Sloosh haldi `#e6ab2a`, Coinbase neel `#2b4a94`, Spacelab phiroza `#3f8f93`, Swoopy jamun `#5b3968`, Santul mehndi `#6f7d2c`, Kiryouku geru `#a4552f`.
- Logos bottom right, Work cards only: Sloosh = ShopOS + Sloosh; Coinbase = Coinbase + Polygon; Spacelab = ShopOS.
- Copy: Sloosh "The creator app from ShopOS. It opens on real work you can recreate." Coinbase "1M+ users, and 100K+ claims on day one." Spacelab "One-click AI workflows that anyone can build. 10K+ made so far."
- **Phones (up to 520px):** title, picture and logos only, no line of text. Heights at 390px: Sloosh 212, the pair 108, projects 95. Titles 17 / 14 / 13px. The Sloosh pause button moves to the title row's right end so it does not cover the video's own button (44px tap area). The Spacelab card plays a video too (2026-12-22): `public/projects/spacelab-preview.mp4`, 48.6s to 66s of the case study's execution clip at 832px, 15fps, no sound; its button follows the same rule.

### Fonts
| Face | Where |
| --- | --- |
| DM Sans (unchanged) | Everything by default: wordmark, names, card titles, body, links |
| DM Mono (replaces IBM Plex Mono, and Doto wherever Cakra does not) | Dates, counts, clock, copyright, timeline captions, small labels |
| Cakra (new) | Section titles, stat numbers, timeline years, the footer's Site links |

- Section titles: 17px desktop, 14px phone. Their glyphs: 13px desktop (3px dots, 2px gap), 11px phone (3px dots, 1px gap).
- Stat numbers `clamp(21px, 2.4vw, 28px)`; years 16px.
- All footer text is `text-xs` (12px), the Cakra links with 0.05em tracking.
- Wordmark stays DM Sans. Noto Sans was tried and dropped.

### Playable timeline
- One tune, "Morning": synth pad and slow flute, 60 dots = 60 months. No visible buttons and no speed switch (both tried and removed).
- Click or tap the timeline to play, again to stop. Hover plays the month under the pointer and stops on leave. A logo plays its own notes; while the tune is on, any click stops it.
- Hints: "Click to play" on hover, "Tap the timeline to play" always on touch. The project's date and name replace the hint as it plays.
- A visually hidden button carries keyboard and screen reader control; its focus outlines the timeline.
- Dots: the playing one swells 1.9x (bars 1.6 x 1.4), its neighbours 1.42, 1.27, 1.17, all others 1.1. The wave lifts them along the tune. Reduced motion: colour only.

## Assumptions to confirm

Proposed by Claude in the chat and never answered. Defaults are what to build unless he says otherwise.

1. **Other pages.** `ProjectCard` is the one shared card, so the new look also reaches `/work/<org>` and `/projects`. Default: yes, and give every project a colour in the card data (Dehidden's other projects, Ganapati, Mehfil, Paper Noise have none yet). Show him the colours.
2. **DM Mono site-wide.** Default: yes, except the souvenir card, which keeps Plex.
3. **Dock music.** Default: the timeline and the dock player pause each other.
4. **"10K+"** comes from `data/agent-memory.md` ("10K+ spaces created so far"). He was asked to check it is current.
5. PlayAI Hub is dated Jan 2026 under Dehidden, though that job ended Dec 2025. Separate from this build.

## Build order

**1. Fonts.**
- `app/layout.tsx`: Doto (`--font-label`) goes. `--font-mono` comes from `cardMono` in `lib/card/fonts.ts`, which the souvenir card also draws with. Give the site its own DM Mono on `--font-mono`; keep Plex for the card under another variable, and update both files' comments.
- `tailwind.config.ts` lines 103 to 107: `label` and `dot` pin Doto's variable weight. `lib/homepage/tokens.test.ts:118` checks `dot`. `app/globals.css:256-260` enlarges `.font-label` to suit Doto; undo that.
- Doto also shows on `/cv`, `/coffee`, `/books`, `/shelf`, the chat, command palette and shortcuts (`grep -rn "font-label\|font-dot" app components`). Vice Hunt reads `--font-mono`, so it changes too: check it.
- Cakra: `mockups/home-work/fonts/cakra/` holds the woff2 (147 KB) and `OFL.txt`. Self-host with `next/font/local`, trimmed to the characters in use; the licence declares no reserved font name. Ship the licence beside it, as `lib/card/LICENSE-fonts.md` does.
- Blog figures assume a 0.6em mono advance (`lib/blog/figures/marks.ts`); DM Mono measures 0.6em too. Only the comment needs changing.

**2. Cards.** `components/project/ProjectCard.tsx`, `components/common/GalleryFrame.tsx` (also frames blog figures: do not restyle it for them; it holds the logo map), `components/home/WorkSection.tsx`, `ProjectsSection.tsx`, `WorkPreviewVideo.tsx`, `lib/projectCards.ts`. In the live site Sloosh links to `/work/shopos#sloosh`; the mockup uses `/work/shopos/sloosh`. Both exist; the mockup's matches Spacelab's `/work/shopos/spacelab`.

**3. Section heads and footer.** `components/home/HomeSection.tsx`, `components/layout/SectionGlyph.tsx` (shared with `/cv`, `/shelf`, `/swoopy`: size it from the homepage's CSS), `components/home/Reading.module.css`, `components/Footer.tsx`.

**4. Timeline.** `components/home/Matrix.tsx` already has selection, tooltips and phone fades: merge with them, do not stack a second set of handlers. Port `src/tune.js` as a pure module for the notes and a client hook for sound, loaded on first interaction. `components/SiteMusic.tsx` is the dock player. Stay silent when `navigator.webdriver` is true, as Vice Hunt does.

**5. Docs and gates, same change.** `CLAUDE.md` (type faces, homepage first screen, section label row, project card, footer), `docs/design-system.md`, `.claude/skills/design-system/SKILL.md`, and `data/agent-memory.md` if any fact changes. Easings, durations, colours and sizes become named tokens: no literals in components, no `text-[Npx]`. Then run tests, `tsc`, lint, build, `verify-simplification.sh`, `check-vice-hunt-bundle.sh`, `check-starter-pack-bundle.sh` and `home-first-load.sh`.

## Gotchas

- **Cakra's "1" reads as a "4" under `tabular-nums`** ("1M+" looked like "4M+"). Stat numbers need `font-variant-numeric: normal`.
- **Cakra's "+" is hair-thin.** Leave U+002B out of its `unicode-range` so it falls back to DM Sans.
- Cakra has one weight and shows all capitals. Keep real casing in the markup.
- **Browsers block sound until the first click or key press**, so hover is silent before that. It only moves the dots.
- Stagger only the dots' transform. Delaying colour or scale made late dots light up behind the music.
- A plucked-string version of the tune was "bad and very noisy". Keep it soft (peak about 0.47, almost nothing above 2.5 kHz). Claude cannot hear it: he judges the sound.
- Card title contrast on phones is at least 6.5:1 in dark, 9.7:1 in light. Re-measure if colours or glows move.
- At 2:1 the Coinbase picture cuts through its bottom logos; phones use 2.2:1.
- `src/checks/*.mjs` drive headless Chrome and take `<index.html> <width> <?theme=dark|light> <output prefix>`; `mob.mjs` (cards and contrast), `head2.mjs` (section heads), `foot.mjs` and `nocta.mjs` (timeline) are the useful ones.
