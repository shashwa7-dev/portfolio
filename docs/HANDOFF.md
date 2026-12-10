# Handoff

Updated 2026-12-10 (second session).

## Where things stand

### Now: phase 1 (removal) built on `homepage-removal`, not pushed

The homepage rebuild runs in two phases, two PRs (Shashwat's call). Phase 1 is done on branch `homepage-removal` (from `master` d0c88ba), executed with subagent-driven development: a fresh implementer and a task reviewer per task, then a whole-branch review and one fix wave.

Commits:

- `cb2defd` Remove the Diwali avatar; `b696bf3` its orphaned images (`public/images/diwali/`)
- `67a9860` Replace the spinning hero photo with a plain one (a focusable span with a round `next/image`, "Open to work" tooltip, amber live dot)
- `53a6a6e` Remove GTA 6 mode; keep Vice Hunt at `/vice-hunt` (files now in `components/vice-hunt/` and `lib/vice-hunt/`, footer "Play Vice Hunt" link, `scripts/check-vice-hunt-bundle.sh`)
- `d47e4eb` Make the hero phrase static; `6fb4bae` drop the unread `stagger.base` token
- `4d62f07` Sweep leftovers (stale comments, the phrase span kept on one line)
- `abe50e1` Final review fixes: the `?` overlay's "F: Spin the photo" entry, dead `peekAudioContext`, the dead Vice FM HUD counter, readerless hero classes, eager portrait, focus restores the photo's colour, "unlisted" docs reworded, C31 also checks the mp4
- plus the docs commit (this file, the spec, mockups and plan)

How it was verified (all at `abe50e1` unless noted, run by the controller, not only reported by subagents):

- `bash scripts/verify-simplification.sh`: "All checks pass." (new checks C22, C23, C24, C31, C32; C25 deleted)
- `npx tsc --noEmit`: clean
- `npm run lint`: 0 errors, 18 warnings (the pre-existing baseline)
- `npm test`: 67 files, 537 tests pass
- At `4d62f07`: `npm run build` succeeded; `bash scripts/check-vice-hunt-bundle.sh` and `bash scripts/check-starter-pack-bundle.sh` exit 0; `.next/server/app/vice-hunt.html` exists; `About.tsx` has one `<h1>`. The final reviewer confirmed the vice-hunt bundle check can fail (its patterns match real game chunks). The `abe50e1` fixes are comments, a removed shortcut, a removed store and two image props, so the build was not re-run.
- Not checked in a browser (repo rule): Shashwat checks the hero on a 390px phone and desktop, `/vice-hunt` in a fresh tab (Vice FM, Esc pause, Back to site), `/dev/radio` Save under `npm run dev`.

### Review findings left open (all minor, none block the PR)

- The hero photo's alt "Shashwat Tripathi" sits inside the h1, so it reads "Hi, I am Shashwat Tripathi Shashwat" (inherited; phase 2 replaces the hero).
- The footer's `/vice-hunt` Link prefetches the route chunk when the footer scrolls into view (judged statically, not measured; parked; `prefetch={false}` if it matters).
- Five readerless CSS tokens predate this branch: `--duration-fill`, `--duration-hero`, `--duration-throw`, `--ease-fill`, `--ease-flip`.
- `components/vice-hunt/scene/scene.module.css:3` names a git-ignored `.superpowers/` path (pre-existing).
- The "GTA VI tribute mini-game" copy on `/vice-hunt` and its OG card stays on purpose: it is the game's identity.

### Delivery

1. **Removal** (this branch): ready for a PR once Shashwat says to push.
2. **Update** (plan not written yet): the new homepage, tokens (spearmint accent, three-face type rule, spacing scale), the layout-level footer, the phone layout and dark mode, as one PR. Write its plan with superpowers:writing-plans from `docs/superpowers/specs/2026-12-10-homepage-grid-design.md` once phase 1 is merged, in its own session.

### Decisions carried from the design session

- Accent: **spearmint**, `#087068` light (5.7:1), `#22c7ad` dark (9.1:1), as a **new token**. The existing `--accent` is the near-black on every button and stays.
- The type rule (Doto display only, DM Sans for words, Plex Mono 12 for metadata) and spearmint apply to the homepage and the global footer now; other routes in a later pass.
- Phone layout from 320 to 1023px (scale capped past 430), desktop grid from 1024px, badge still from 1280px.
- Stat reads "5+ yrs" (as `lib/stats.ts` already says). Margin notes turn spearmint too.
- Defaults Shashwat did not explicitly confirm: **Doto section titles** and the **grainy hologram**. Ask if unsure when phase 2 starts.

## Next step

**Stacked, not merged (Shashwat's call, 2026-12-10):** `homepage-removal` stays unmerged and unpushed; it gets stack-merged later. Phase 2 is on branch **`homepage-grid`** (cut from `homepage-removal` at `bd33f7f`), built from the plan `docs/superpowers/plans/2026-12-10-homepage-grid.md` with subagent-driven development (Shashwat's choice): a fresh implementer and a task reviewer per task, a scoped re-review after each fix round.

### Chunk A (Tasks 1 to 5) done, third session, 2026-12-10

| Task | Commits | Review |
|---|---|---|
| 1 Tokens and first-load baseline | `a1460a3` | clean |
| 2 Months and year glyphs | `7affdb8` | clean |
| 3 Timeline and stat evidence (`tickerStats` renamed `heroStats`) | `d179b17` | clean |
| 4 Grid maths, copy, clock, social handles | `926f827`, `468aa1f` | 1 fix round (boundary tests) |
| 5 Shared hologram and baked soft foil | `04ad69b`, `536ac69` | 1 fix round (mangled grain SVG attributes; baked conic orientation; freshness test tightened to 0.5) |

Verified by the controller at `536ac69`: `npm test` 586 passed + 1 todo (the grid CSS test, turned on in Task 6); `npx tsc --noEmit` clean; `npm run lint` 0 errors, 18 warnings (baseline); `bash scripts/verify-simplification.sh` "All checks pass." The baked `public/home/holo-soft.webp` was looked at (soft pastel conic). Nothing visible on the homepage changed yet except that the old stats ticker lost its "Coinbase × Polygon" aside (the ticker is deleted in Task 7).

Timeline colour separation (CIEDE2000, own script, not the dataviz skill; ink vs signal / signal vs span): plain light 32.3 / 33.8, dark 28.9 / 34.7; deuteranopia light 23.3 / 26.8, dark 16.9 / 20.2; protanopia light 25.5 / 21.0, dark 14.0 / 24.2; tritanopia light 35.1 / 36.0, dark 29.0 / 38.7. Ruled acceptable (the spec quoted 14.6 for dark ink vs spearmint).

Minor findings parked for the final whole-branch review (full list in the ledger): `home-first-load.sh` skips missing chunks silently; a few `buildTimeline` rules lack assertions and empty input gives NaN; `fitInk` has no zero-width guard; `footerSite` duplicates `navLinks` (dedupe in Task 13); the 0.5 freshness threshold may trip on another libwebp/canvas version.

Gotcha: `@napi-rs/canvas`'s `createConicGradient` ignores its start angle and always starts at 12 o'clock clockwise (probe-verified); `lib/holoSoft.ts` rotates the context by `from` instead.

### Continue with Chunk B

Start the next session with:

> Read docs/HANDOFF.md first, then continue with Task 6 of docs/superpowers/plans/2026-12-10-homepage-grid.md.

Read first, in order: this file; the plan's Global Constraints, Review Focus and Chunk B; the SDD ledger `.superpowers/sdd/2026-12-10-homepage-grid/progress.md` (git-ignored, local: rulings, parked minors, the reusable `implementer-instructions.md`, `reviewer-instructions.md` and `global-constraints.md` beside it; briefs for later tasks come from the skill's `scripts/task-brief`). Resume with superpowers:subagent-driven-development; its resuming reference says how to pick up a ledger. Carried rulings: Task 13 removes `footerLinks` (kept until then); Task 8 sets `--months` on the matrix wrapper for Task 15.

**Code facts:** `.superpowers/research/2026-12-10-homepage-grid-facts.md` (git-ignored, local; about 30k tokens): hand the relevant sections to implementers rather than reading it all in the main session.

### Phase 2 traps the facts file found (put them in the plan)

- **Type scale:** Tailwind has no 12/14/16/18px steps (`sm` 13, `base` 15, `lg` 17) and `text-[Npx]` is forbidden (C01). The three-face rule needs new `fontSize` tokens. Mono 12 must not go through `font-label` (it bumps `text-xs` and pins Doto `"wght" 900, "ROND" 100`; the mockup's Doto is not rounded: check the look). The wordmark's `-0.045em` needs a tracking token (C02 forbids `tracking-[Nem]`).
- **Shared components:** `Section` and `SectionLabel` are also used by `/swoopy`, `/shelf` and `/cv`. The homepage cell needs its own component (or a variant) that reuses `SectionLabel`'s pieces; the mockup's glyph hash differs from the repo's FNV-1a: keep the repo's.
- **Tests that break on deletion:** `lib/starter-pack/layout.test.ts` reads `components/About.tsx` for `data-badge-line`; check C27's `CTA_FILES` lists `About.tsx` and `Closing.tsx` (a `grep -L` on a deleted file errors). Update both in the task that deletes them.
- **Test harness:** vitest is node-only (`lib/**`, `games/**`); no jsdom, testing-library or Playwright. Matrix layout, glyphs, month mapping and counts must be pure `lib/` modules. The phone overflow check has no harness: manual by Shashwat, or a small script with `@napi-rs/canvas` is not enough; decide.
- **Data:** ship dates are `"Mon YYYY"` strings and periods `"MM.YYYY"`; a parser goes in `lib/`, not the component. `DIG` has digits 2 to 6 only: add 0, 1, 7, 8, 9 for a range that outlives 2026. ShopOS has an end date (`10.2026`), so `isCurrent` finds no org: the markdown route's "Currently building" is silently empty today, and the "where I was" row and "now" need a rule. PlayAI Hub is dated Jan 2026 but Dehidden ends `12.2025`. Mehfil and the ShopOS products are undated (not dotted). Stats live in `lib/stats.ts` (`stats`, `tickerStats`, pinned by `lib/stats.test.ts`); the 1M+ evidence line must come from the `coinbase-polygon-nft` record. `app/markdown/route.ts` hard-codes its stats instead of reading `lib/stats.ts`.
- **Clock:** `LocalTime` prints `h:mm AM IST` (en-US 12h, flag, "BLR ·"); the design shows `10:42 IST` (en-GB 24h). It needs a variant or a change.
- **Dock:** `.dock-wrap` must never take `opacity`, `filter` or `mask`; a `transform` on it may also re-root the fixed `.dock-blur` (untested). The global reduced-motion rule strips transform transitions, so the reduced fade needs an explicit opacity transition.
- **Hologram:** the foil is a CSS `conic-gradient`, which sharp and SVG cannot render, so baking its blur needs canvas (`@napi-rs/canvas` is already a devDependency; `sharp` is only transitive). `lib/starter-pack/holo.ts` uses a different glint ratio than the mockup, so the shared maths takes parameters.
- **Not in the design doc, decide:** `LaunchNudge` (the Mehfil nudge mounted in `app/page.tsx`), `CardNudge` (in `Closing.tsx`), the Reading row in `Currently` (the design drops it and relabels "Frontend" to "Core"), the footer's MIT License link, and the "Twitter" label in `socialLinks` versus the design's "X".

## Phase 2 baseline

Homepage first-load JS (gzipped sum of the unique `/_next/static/chunks/*.js` in `.next/server/app/index.html`): **274185 bytes**. Command: `npm run build && bash scripts/home-first-load.sh`. Measured at commit `49fb08c` (before any phase 2 code). Task 17 compares against this.

## Gotchas learned

- In Next 16, `next/image`'s `priority` is deprecated: use `loading="eager"` (or `fetchPriority`); see `node_modules/next/dist/docs/01-app/03-api-reference/02-components/image.md`.
- The leftover sweep regex and C31 had no `spin`, so the `?` overlay's "Spin the photo" entry (`lib/shortcutsData.ts`) survived until the final review. When deleting a feature, grep its user-facing labels too, not only its identifiers.
- A plain `npx shadcn add <x>` serves **v3** files here. Add from `https://ui.shadcn.com/r/styles/new-york-v4/<x>.json`, then check the `cn` import.
- The tactile CSS is unlayered, so Tailwind classes passed to a tactile Button cannot change colour, background, border, radius, opacity, position or transition. Layout classes work.
- `scripts/verify-simplification.sh` helpers: `absent ID "label" path` and `count ID "label" N cmd...`.
- Vice Hunt's assets stay in `public/gta6/` on purpose (the OG card and CSS URLs point there); `--duration-gta-*` token names stay too.
- The `/dev/radio` editor rewrites `components/vice-hunt/track.ts` by path; its "Create update PR" needs that path on a pushed ref, so it works once this branch merges.
- `public/audio/card-reveal.mp3` is the visitor card's chime, not the spinner's.

## Manual checks for Shashwat

- [ ] Copy button with the clipboard refused (Task 10, Review Focus 1): open the homepage over plain `http://` from another device on the network (for example `http://<laptop-ip>:3001/`), press the address button under "Get in touch". It must show no tick, and a screen reader (VoiceOver) must announce "Couldn't copy. The address is contact@shashwa7.in". Over `https://` or `localhost` it shows the tick for 1.6s and announces "Email address copied".

## Open decisions for Shashwat

- Push `homepage-removal` and open the PR?
- Approve the design doc in full (Doto section titles and the grainy hologram were confirmed on 2026-12-10).
- Carried over, still open: the badge toggle shows "HIDE" while its accessible name stays "Show what I shipped" (WCAG 2.5.3); the badge mounts before `<About>`, so its controls come first in tab order; `frost.ts` saturates copies shown grayscale; a few weak badge tests; whether to move the borderline controls (card Download/Share, /offcod8 Enter, Show all, dice Roll pill, Watch demo label, filter chips) onto the Button; merging three duplicate public assets (about 45 KB).

## Uncommitted changes

On `homepage-grid`: this file's "Next step" rewrite (uncommitted; commit it with the phase 2 plan). `homepage-removal` is clean at `bd33f7f`. Nothing is pushed. A dev server may still be running on port 3001 from the phase 1 check.
