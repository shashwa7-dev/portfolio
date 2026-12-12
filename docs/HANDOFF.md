# Handoff

Updated 2026-12-12 (ninth session: Chunk C landed in the eighth; this one was Shashwat's direct polish requests, a review and its fixes). Read "Now (ninth session)" first; the sections below it are history.

## Now (ninth session, 2026-12-12)

Branch `homepage-grid`, nothing pushed (it stacks on `homepage-removal`, also unpushed). The intro plan (`docs/superpowers/plans/2026-12-11-intro-two-column.md`) is done through **Task 8** (Task 7 `066dfc7`..`e1c160c`, Task 8 `cb3a313`, both reviewed clean; the ledger `.superpowers/sdd/2026-12-11-intro-two-column/progress.md`, git-ignored, has every ruling). **Task 9 (the docs sweep) and the whole-branch review are still to do.**

This session's commits, all on Shashwat's direct requests (he opted out of brainstorming rounds and judged each on the dev server):

| Commit | What |
|---|---|
| `1d3c4a3` | Backdrop: three baked blur copies under the sharp photo (`lib/homepage/backdropBlur.ts`, `npm run home:backdrop-blur`, freshness test), blur only where the mask already fades; grayscale kept. Timeline key: Doto title "{year} to now" over the three dot kinds, fitted to the key cell and kept inside the backdrop's clear foot; timeline and key a `--pad` above the strip. Get in touch: GitHub, LinkedIn, X as `secondary` icon Buttons beside "Copy email" (`addressFromDesktop` removed). Strip: half height (`HERO.rows.strip` 0.0525, `--phone-strip` 28k), no play/pause icon (the whole strip is an invisible pause button, WCAG 2.2.2), blur fades at both ends, no bleed past the 1600px sheet. Lede: frosted glass in the accent (oklab mixes of `--signal`, 80% over `backdrop-filter: blur(24px) saturate(160%)`, halftone `::before`), `lib/homepage/lede.test.ts` |
| `7e5ba62` | Badge off the intro "for now": `Hero.tsx` no longer mounts it; code, tests, CSS and bundle check kept; agent memory and CLAUDE.md say so |
| `7565bda` | Review fixes: strip durations halved (`strip` 75s, `ticker` 30s) to keep ~14px/s desktop and ~21px/s phones, `REPEATS` 3; hover pauses only on `(hover: hover)`; lede deep tone narrowed (contrast test widened to the real 81% reach and the real photo behind the glass: light 5.44, dark 8.06); reduce transparency turns the lede solid and drops the strip fades' blur; CLAUDE.md's wrong "contact cell" and deleted hologram corrected |

Tried and reverted on his call: a blob drift animation on the lede (two versions; "looks bad"), the backdrop in colour.

**Verified at `7565bda`** (controller): `npx vitest run` 674 pass; `npx tsc --noEmit` clean; `npm run lint` 0 errors, 16 warnings (baseline); `bash scripts/verify-simplification.sh` all pass; `npm run build` OK; `bash scripts/home-first-load.sh` 269049 (limit 274185); `check-starter-pack-bundle.sh` and `check-vice-hunt-bundle.sh` exit 0. Contrast over the backdrop after the strip was halved, modelled outside the repo (sharp photo, CSS grayscale, the three masks, 0.9, worst pixel per text box, 1024x640 to 1920x1080): worst light 4.61 (stat captions, 1024x640), dark 6.62; the key sits wholly in the clear foot. The script is not committed (scratchpad); see open finding 4.

**Review of `1d3c4a3`** (fresh reviewer, "with fixes"): Important 1 (strip half speed), 2 (sticky hover on touch) and 4 (CLAUDE.md cell) fixed in `7565bda`; Important 3 (badge would shrink to ~80px at 1280 because the CTA block grew ~193 to ~258px) is moot while the badge is off, but **re-check `fit()` and the CLAUDE.md size estimates before remounting it**. Minor findings still open:
1. `key.test.ts` matches the fit expression as a string; Doto's 0.6em advance (measured with @napi-rs/canvas this session: 6.6em for "2022 to now") and the one-line items are not asserted numerically.
2. The strip's invisible button: `cursor: pointer` over the email suggests a link; an odd number of clicks leaves it paused after the mouse leaves; it blocks selecting the address. Consider `cursor: default` on hover devices or `aria-pressed`.
3. `title={name}` duplicates `aria-label` on the icon links (matches the badge's Card.tsx).
4. CLAUDE.md credits `backdrop.test.ts` with the backdrop's 4.5:1, but no repo test checks it; port the contrast model into a test (sharp is already used there).
5. The CLAUDE.md Starter pack bullet still describes the badge in "the contact cell (L3 to the right edge)"; it moved to the identity cell in Task 4. Fold into Task 9.

**Next step:** Task 9 of the intro plan (docs sweep: its carried items are in the "Carried to Chunk C" list below and the ledger, plus findings 4 and 5 above), then the whole-branch review (`homepage-grid` against `homepage-removal`), then ask Shashwat about pushing both branches. Separately, Shashwat asked for **logos on the timeline** (Coinbase, Polygon, ShopOS; Santul, Swoopy): not started, needs a design pass with him. Read first, in order: this section; CLAUDE.md "Homepage first screen" and "Starter pack badge"; the plan's Task 9; the ledger's last 30 lines.

Gotchas from this session:
- `app/globals.css` hunks for different features interleave, so one commit per feature needs hunk surgery; this session committed by session instead.
- Lightning CSS emits a `var(--signal)` fallback for every `color-mix()` and keeps the real value behind `@supports`: expected, not a bug.
- `:is()` cannot hold pseudo-elements (`:is(.a::before)` drops the whole rule); write the selectors out.
- Never put `cat` with no input in a Bash command: it waits on stdin and hangs the call.


## Now: the intro on one spine, Chunks A and B of 3 done (seventh session, 2026-12-11/12)

Plan: **`docs/superpowers/plans/2026-12-11-intro-two-column.md`** (9 tasks, 3 chunks), from the spec `docs/superpowers/specs/2026-12-11-intro-two-column-design.md`. Shashwat approved the plan ("do a quick audit and proceed if all good"). Executed with subagent-driven development; the ledger (rulings, review outcomes, carried minors) is **`.superpowers/sdd/2026-12-11-intro-two-column/progress.md`** (git-ignored), with each task's brief, report, review diff and review beside it.

| Task | Commits | Review |
|---|---|---|
| 1 One-word stat labels, shorter strip copy (agent memory's strip line kept in step) | `065276f`, `d8ca8b2`, `7346fda` | clean |
| 2 Dot clip layouts (`lib/homepage/clips.ts`) and clip motion tokens | `d28d9fc` | clean |
| 3 Desktop first screen on one spine (`HERO`, `cellAt`, `focusAt`, `matrixPitch`, `fitMark`; new cells; hero exactly `--hero-h`) | `7654f18`, `0948973`, `fa7865f` | approved after 1 fix round |
| 4 Badge in the identity cell: right-hung against L1, `visible: false` when under `minWidth`, `clear` the largest right edge of every `[data-badge-clear]` | `0d89498`, `5d3cc25` | clean; optional fix (toggle reset when hidden, stale comments) |
| 5 Stat clips (`StatClip.tsx`), replay on hover / tap, `data-idle` pauses the clip and "now" pulses off screen and in a hidden tab | `c191e2a` | clean |
| 6 LED strip (Doto words, dot-grid face, `--strip-lit`, `--strip-led-off`), darker year glyphs, `R_GLYPH` 2.3 | `63aba6e`, `5153e30` | clean. Ruling: `duration.strip` 60s to **150s** so the bigger words keep the old ~14px/s drift (spec: "unchanged behaviour"); `REPEATS` 4 to 2 |
| Shashwat's requests mid-session | | |
| Divider between the lede and the index (the lede's right border on desktop; phones had it) | `a7a143b` | controller, tested |
| 4b Strap pinned at the page's top edge (`anchorY` 0), its `segLen` derived from the cell so the card rests `rise` above the baseline (min 22) | `17d9f00` | reviewed (opus): its one Important, the sway (+/-42px instead of +/-19px), fixed by 4c |
| 4c Poster portrait on the card (`mascot.webp` from his orange OFFCOD8 poster, full-bleed `FIGURE`, grayscale by the existing filter, blur copies remade); strap of two thin threads (`lib/starter-pack/strands.ts`); `CELL_FIT.maxWidth` 140; breeze scaled by `min(1, 22 / segLen)`; `fit()` keeps the card's sway (`SWAY` 41.6 card units, measured) clear of `gap` and `inset` | `e4c5aa4`, `8684780`, `9652ca0` | clean |

| Wordmark: no shrink on load (measured DM Sans 600 ink pinned, no late re-fit) | `94892b3` | controller, tested |
| Wordmark in CSS: a server component, its size from container units (`--mark`, `PERPX` 4.6448), both edges box-anchored, CSS held equal to `fitMark` by test; first load -1.6 KB | `a13e401` | clean (4 minors in the ledger) |
| 4d Kitchen photo on the card (replaces the poster); larger card: breeze eased on long straps (`breezeScale`), `REACH` (corner reach incl. tilt, by segLen) replaces `SWAY`, `maxWidth` 180, gap/inset **16 to 8** | `4ef465e`, `24c96f2` | clean (4 minors in the ledger) |
| Backdrop trial: the kitchen photo, grayscale and masked, in the key cell (desktop; transparent behind the timeline key's band; opacity 0.9 light / 0.45 dark) | `516c35b` | not reviewed yet: Shashwat is judging it on screen first |

| 4e The badge is just the photo: shipped toggle, bubbles, tray, clack, panel, progressive blur and `audioContext.ts` removed; social icons paper-white on an ink chip (11.4:1 or better on the photo, pinned by a test) | `371d18b`, `61fd8b9` | clean (3 minors; two doc ones fixed in the handoff commit) |
| Backdrop round 2: hero-wide (see Open decisions) | `865cae4` | not reviewed yet (trial) |

At `61fd8b9` the implementer reports 640 tests pass, build OK, first load **270457**. Earlier, at `516c35b`, the controller verified: `npx vitest run` **663** tests pass; `npm run build` OK; `home-first-load.sh` **270459** (limit 274185). Earlier, at `9652ca0`: `npx vitest run` 81 files, **643** tests pass; `npx tsc --noEmit` clean; `npm run lint` 0 errors, 16 warnings; `bash scripts/verify-simplification.sh` exit 0. Implementers report `npm run build` OK, `check-starter-pack-bundle.sh` exit 0 and `home-first-load.sh` **271694** (limit 274185) at `9652ca0`.

Known state: **phones are knowingly unfinished until Task 7** (no contact cell; the hologram files stay until Task 7 deletes them).

Carried to Chunk C (also in the ledger):
- **Task 7** must keep Task 5's 40px phone clip rule and Task 6's `--phone-strip: calc(56 * var(--kpx))`. The phone strip now drifts at ~32px/s (was ~21) because its words grew while `--duration-ticker` did not: rescale it in Task 7 the way Task 6 did for desktop. The phone `.strip-set` font size has no test.
- **Task 9's docs sweep**: `data/agent-memory.md` ~line 119 ("5+ yrs building web apps" describing the first screen, now "5+ years"); the homepage-grid spec's stats-row wording (~line 60); CLAUDE.md "Homepage first screen" bullet; `globals.css` ~1893 comment says "higher specificity" where it is `!important`; Strip.tsx's 0.62em Doto advance is an estimate.
- Badge minors (final review): `clearEls` read once at mount (pre-existing); no hysteresis at the hide threshold; a re-show replays the entrance and a `segLen` change rebuilds the strap at rest; at segLen 22 with a 140px card the tilted corners leave ~2px of the 16px gap (fine at the real ~50); `frost.test.ts` `DRIFT = 6` separates fresh (1.0 to 1.8) from mirrored (7.9+) copies, thin on the mirrored side; the strands' parallel test checks only the first offset.

**(Superseded: Tasks 7 and 8 are done; see "Now (ninth session)" at the top.)** Old next step: Chunk C, Task 7 (phones in reading order, the hologram deleted), then Tasks 8 and 9, then the whole-branch review. Read first, in order: this section; the ledger `.superpowers/sdd/2026-12-11-intro-two-column/progress.md`; the plan's header, Global Constraints, Review Focus and Task 7. Resume with superpowers:subagent-driven-development (it finds the ledger through `scripts/sdd-workspace` and its `references/resuming.md`).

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

### Chunk B (Tasks 6 to 10) done, same session, 2026-12-10

| Task | Commits | Review |
|---|---|---|
| 6 First-screen grid, identity, wordmark, index, strip, IST clock | `18503e6`, `e1d6f83`, `31f714e` | 2 fix rounds (strip loop gap; then the strip ran 4x fast, duration now scaled by `--strip-repeats`) |
| 7 Badge in its cell; About, StatsTicker, LocalTime deleted | `7f98f14` | clean (strap drawn straight from `STRAP_TOP` to the anchor, drawing only) |
| 8 Stats row and dot-matrix timeline (server SVG, CSS spotlights) | `b693099`, `9cc3e8b` | 1 fix round (boot replayed after every spotlight; pattern id unique; `HeroStat` type) |
| 9 HeroInteractions: cell highlight, spotlight, dot tooltips, boot once | `898071c` | clean |
| 10 Get in touch: hologram, mail button, copy button | `5af62cb`, `b17c9a6` | 1 fix round (copy button shell kept on the server, `COPY_HOLD_MS` in `lib/motion/copy.ts`: −1.9 KB first load) |
| Checkpoint B fix wave | `991cc80`, `9bdb205`, `b722691` | re-review clean |

Checkpoint B chunk review (opus) found four Important issues, all fixed in the wave: the first screen overflowed 100dvh on laptops and `overflow: hidden` clipped the strip; the chat bubble covered the strip's pause button; the dark-mode focus ring on the hologram paper was ~2.2:1; the timeline's "now" was frozen at build. **Shashwat's decisions during the wave:** the timeline always spans its full cell (pitch = width / months), and the first screen is at least `max(100dvh, 640px)` and grows when it needs room (1470x830 +29px, 1280x690 +65px, 1440x640 +113px; 1440x900, 1920x1080, 1024x768 stay one screen); the base row and the strip are sized from `max(100dvh, 640px)`, not the grown height; the strip is 30% shorter (7.7%, ×0.7 below 1024px). Also: the pause button moved to the strip's left end, `revalidate = 86400` on `app/page.tsx` (`/` stays static, regenerated daily), the contact cell pins the light `--ring`, hologram `will-change` only on hover devices with motion, ticker labels "Pause the strip" / "Play the strip".

Verified by the controller at `b17c9a6` (before the wave): build OK, both bundle scripts exit 0, `home-first-load.sh` 276324. At `b722691`: `npm test` 591 passed; `npx tsc --noEmit` clean; `npm run lint` 0 errors, 16 warnings; `verify-simplification.sh` exit 0. The implementer reported build, bundle scripts and first load 276323 at `b722691`. **First-load JS is +2138 bytes over the 274185 baseline** (hologram ~0.9 KB, Phosphor Copy/Check ~1.1 KB); Task 17 must bring it back (Tasks 11 to 14 delete code).

Parked for Task 17 / the final review (full list in the ledger): no-JS inert pieces (invisible clock gap, dead copy and pause buttons; `.no-script` could hide them); stale code comments naming deleted files (`CardNudge.tsx:17`, `lib/stats.ts:2-4`, `ActiveBadge.tsx:14`, `Book.tsx:58`); the "now" pulse animates `fill-opacity` forever (main thread) even off-screen; dot radius exceeds the spec's 2.7px cap (4.7px at 1920); the spec's "pitch = width / months" is right again but its "100dvh" lines need the growth rule; CLAUDE.md's source-of-truth table and "Hero intro line" still name `About.tsx`; strap SVG box now spans from `STRAP_TOP` (bigger per-frame repaint); tooltip clamp can go negative on tiny viewports; Task 16's audit should add a vertical check (hero `scrollHeight` vs content) at 1280x690, 1440x900, 1470x830.

### Chunk C (Tasks 11 to 14, plus 13a) done, fourth session, 2026-12-10/11

| Task | Commits | Review |
|---|---|---|
| 11 Section cell (`HomeSection`, `RowLink`, `SectionGlyph`), Work, Writing, Projects | `5428e5a`, `89026e0` | 1 fix round (content cell inset was 64px, spec 48px: the plan's token list was wrong and is corrected; one `--pad`; one hover gate; `href`/`linkLabel` union). `ViewAllLink` deleted (no users left) |
| 12 Currently, Questions, Say hi; Button `xl`; `lib/faqs.ts` | `912acc7` | clean. `text-sm` moved from the Button base onto each size (tailwind-merge reads `text-body` as a colour); a refused copy now shows the address in the label; the Radix accordion left the homepage (first load −5.4 KB) |
| 13 Footer on the grid | `7d254a5` | clean. `footerSite = [...navLinks, Coffee]`, `footerLinks` deleted |
| **13a** Badge in the contact cell (Shashwat's request, mid-session) | `072d574` | clean. See below |
| 14 Dock hides on the first screen (`DockAway.tsx`) | `11c2981`, `3053889`, `ee9d78b` | 2 fix rounds (a 1px sentinel missed instant jumps, now a region over the hero's top 85%; the dock held for keyboard focus only, `:focus-visible`) |
| Checkpoint C fix wave | `feab29b` | re-review clean |

**Task 13a (Shashwat, 2026-12-10):** "move the lanyard card to the contact me section in the intro", then "there is no point preserving that card space, remove it". His answers to the follow-up question: remove the hologram where the badge hangs, and (before the second request) leave the old cell empty. As built: from 1280px the badge hangs in the contact cell beside the "Get in touch" and copy buttons, never over them (`BadgeCell.clear`, measured from `[data-badge-clear]`; the card is centred when there is room and is 118px at 1280x640, 1280x800, 1440x900 and 1920x1080); the hologram is hidden there from 1280px (CSS and its listeners keyed on `VARIANT_QUERY.hang`); the empty L3 to L4 cell is gone and the contact cell spans L3 to the edge at every desktop width (`cellAt` merges row 1's last two columns). **Controller's ruling, not his explicit call:** the hologram stays below 1280px (1024 to 1279 and phones), because there is no badge there and Task 15 builds the phone "Get in touch" link on it. Flip it if he wants the hologram gone everywhere.

**Checkpoint C review** (opus, whole chunk) found two Important cross-task issues, both fixed in `feab29b`: the footer's lines sat 1px right of the grid's (border-left vs border-right), and rows and footer links used an animated drawn-in underline against CLAUDE.md's link style and its rejected "nav link underline slides". One shared link class now (`.home-link`, `.home-link-label`, unlayered): `decoration-border-strong`, offset 4, on hover and keyboard focus, a 2px ink focus outline. Also folded in: Projects' title row fits at 1024 (gap `--s-1`), the footer's "/ creatives" is weight 300 (the global rule for 28px and up, over Task 13's brief), the footer columns are named groups instead of a second "Site" nav landmark, the amber pin left `tailwind.config.ts`, and CLAUDE.md, the design-system skill and the spec were brought in line.

Verified by the controller at `ee9d78b`: `npm test` 595 passed; `npx tsc --noEmit` clean; `npm run lint` 0 errors, 16 warnings; `verify-simplification.sh` exit 0; `npm run build` OK; `check-vice-hunt-bundle.sh` and `check-starter-pack-bundle.sh` exit 0; **`home-first-load.sh` 270976, 3209 bytes under the 274185 baseline** (Task 17's "must not grow" is met so far). At `feab29b` (controller): 595 tests, tsc clean, lint 0/16, verify exit 0; the implementer reports build OK and first load 270976.

### Chunk D (Tasks 15 to 17) and the final review done, fifth session, 2026-12-11

| Step | Commits | Review |
|---|---|---|
| 15 First screen on phones (also: dock-away below 1024px is `min(85% of hero, 85svh)`, tooltip clamp) | `cf5b874` | clean (9 minors; 4 folded into Task 16) |
| 16 Sections and footer on phones; `scripts/overflow-audit.js`; `--kpx` / `--phone-*` tokens; bubble clearance keyed on `data-chat-home` | `7efb6ec`, `6ec8fe9` | 1 fix round (the audit flagged `.sr-only` text, so it could never reach 0) |
| 17 Verify C33 to C35, markdown route, agent memory, llms.txt, CLAUDE.md, design-system doc | `4f0103b` | clean (C33, C34, C35 each proven to fail) |
| Final whole-branch review (opus) and its one fix wave | `3427a04` | re-review clean (8 of 8) |

Final review: 0 Critical, 1 Important (L3 ran through the stats row's text; now drawn only beside the matrix), 8 Minor. The fix wave also: site metadata says "Design Engineer" (work-history titles in `lib/workData.ts` and agent memory keep "Frontend Engineer" on purpose); 1024 and 1280 queries in range syntax (CSS and matchMedia; Safari 16.4+); no Questions hairlines on phones; the strip's pause button hidden without JavaScript; README and `/offcod8` stale names; `cn()` on `extendTailwindMerge` with the custom sizes (tested); C35 catches every import form.

Verified by the controller at `4f0103b`: `npm test` 599 passed; `npx tsc --noEmit` clean; `npm run lint` 0 errors, 16 warnings; `verify-simplification.sh` exit 0; `npm run build` OK; both bundle checks exit 0; `home-first-load.sh` **271834**. At `3427a04` (implementer, re-review read the diff): 603 tests, tsc clean, lint 0/16, verify pass, build and bundle checks OK, first load **272037** (+203 B from `extendTailwindMerge`; 2148 under the 274185 baseline).

Deferred minors nobody must fix before merge (full list in the ledger): matrix dot radius past the spec's 2.7px from about 1100px (visual); the row-3 cell highlight still tints at L3 over "12+"; the footer rule is full width while sections cap at 473px on 474 to 1023px; phone section heads keep the dotted leader; the Elsewhere address fits 320px by about 3px (the audit confirms).

### Next: the intro redesign (spec written, no plan yet)

After the review, Shashwat asked for the first screen to be reworked ("very misorganized", "everything around" the timeline). Worked out in the visual companion this session; the spec is **`docs/superpowers/specs/2026-12-11-intro-two-column-design.md`** (mockups beside it in `2026-12-11-intro-two-column/`). In short: the first screen on one spine (L1) like the sections, a label column (identity, buttons, badge from 1280px, timeline key) and a content column (wordmark, lede and index, three right-aligned stats with separators and small dot clips, the unchanged timeline), the strip always in the first view (nothing grows; the matrix pitch fits its row), year glyphs at about 2.3:1, one-word stat labels (users, shipped, years), a 1600px sheet cap, and the phone layout in the same order (buttons under the name with no divider, the index as a 2 x 2 of 52px cells), and the strip as an LED board (big Doto letters on a dark dot grid, shorter copy: "Open to work", "Design engineer for AI and Web3 teams", the address). This supersedes the 2026-12-10 rule "the timeline spans its cell and the first screen grows".

The spec ends with an **Audit** section (12 risks the plan must cover with a test or an audit step: the stats row at 640px tall, spotlight evidence in a narrow stat cell, the 1M+ leader, the key's position, the one-cell wordmark fit, a refused copy on a phone, pulses off screen, the sheet borders under the strip, dark-mode clip dots, a vertical overflow audit, and leftovers to delete), and a **Builder check answers** section of calls the controller made that Shashwat has not explicitly confirmed (badge hidden if it cannot fit; the hologram deleted everywhere; the 1600px sheet as one wrapper with `--pad: min(1.25vw, 20px)`; the footer columns optional; the years clip capped at 7 columns). Also the controller's: the key's first line "{startYear} to now, a dot a month", and the stats row `max(14%, 120px)`.

Start the next session with:

> (Done in the sixth session; see "Now" at the top.)

Read first, in order: this file; the new spec and its two mockups (open them in a browser from the repo: they load `public/` images by relative path); CLAUDE.md's homepage bullets; the ledger `.superpowers/sdd/2026-12-10-homepage-grid/progress.md` for rulings and deferred minors. The new plan gets its own SDD workspace (the skill's `sdd-workspace` script makes it).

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

- [ ] Badge strap (Task 7): swing the badge hard at 1440 and look for a kink where the straight piece from the page top meets the simulated strap.
- [ ] Short screens (Checkpoint B): at 1280x690 and 1440x640 the first screen grows past the fold; check the strip, the timeline's bottom row on the strip, and the key text above it. Also check the pause button at the strip's left end and the chat bubble at bottom right no longer meet.
- [ ] Copy button with the clipboard refused (Task 10, Review Focus 1): open the homepage over plain `http://` from another device on the network (for example `http://<laptop-ip>:3001/`), press the address button under "Get in touch". It must show no tick, and a screen reader (VoiceOver) must announce "Couldn't copy. The address is contact@shashwa7.in". Over `https://` or `localhost` it shows the tick for 1.6s and announces "Email address copied".

- [ ] Badge in the contact cell (Task 13a): at 1280x640, 1280x800, 1440x900 and 1920x1080, in light and dark, the badge hangs right of the two buttons and its strap never crosses them; let the breeze run at 1280x640 and watch the card near the copy button; refuse a copy (plain http) and check the badge moves right as the button widens; from 1024 to 1279 the wider contact cell shows the hologram behind the buttons.
- [ ] Dock on `/` (Task 14, Review Focus 5): from the top, Tab never lands on a hidden dock button; past 85% of the first screen it slides up and can be reached; the index links ("Work", "Projects"), End and the footer's "Back to top" leave it in the right state; Home pressed from the keyboard on another route keeps it up until you Tab away, a mouse click on Home does not; with JavaScript off it shows; under reduced motion it fades.
- [ ] Lines and links (Checkpoint C): L1, L2 and L4 run straight from Say hi into the footer with no 1px jog; row, footer and index links underline on hover and keyboard focus with no slide; "Projects" fits its label cell at 1024.
- [ ] Margin notes at 1440: in the right margin, not inline.
- [ ] Overflow audit (Task 16, Review Focus 4): in DevTools device mode at 320x568, 375x667, 375x812, 390x844, 430x932 and 1024x768, paste `scripts/overflow-audit.js` into the Console on `/`; the count must be 0. Then call `openAllDetails()`, paste it again, and expect 0 (its header says how).

## Manual checks for Shashwat (intro, after Chunk B)

- [ ] Desktop first screen at 1024x640, 1280x690, 1440x900 and 1920x1080: one spine, the strip in view, nothing pushed off. At 1024x640 the stats row had under 1px to spare: hover a stat and check the clip, numeral and a two-line evidence line all fit.
- [ ] Wordmark on load away from 1440x900: it settles once on hydration (up to about 30px at 2560x1080).
- [ ] At 1024 a wrapped evidence line leaves an empty line between the numeral and the caption.
- [ ] Stat clips: they play once on load, replay on hover, the spearmint dot pulses; scroll away or switch tabs and come back (paused, then running); reduced motion shows still dots.
- [ ] The LED strip in light and dark: legible, the dot grid even, the drift as slow as before (150s a run).
- [ ] The badge from 1280px: the poster crop (face in the window right of the strip), the two threads meeting at the clip, no kink at the top edge, the card clear of the name, the buttons and L1 while it sways; a refused copy (the label turns into the address) hides it rather than overlapping; resize across the hide threshold.
- [ ] The divider between the lede and the index lines up with the stats' second separator.

## Open decisions for Shashwat

- (Ninth session) Settled: the backdrop stays (grayscale, progressive blur); the badge is off the intro for now. Open: whether and when the badge returns (re-check its fit first); the timeline logos' design; pushing `homepage-removal` and `homepage-grid`. The items below predate this session; the backdrop-trial one is settled.
- Backdrop trial (`516c35b`, then hero-wide in `865cae4`: radial mask from the bottom left, cleared behind the timeline and its key, opacity 0.6 light / 0.4 dark, every text region measured at 4.5:1 or better): keep, tune or revert. If kept: add its sentence to CLAUDE.md "Homepage first screen" and give it a task review (not done yet).
- Badge margins: gap/inset are 8px (the brief said 16) so the card reaches ~135px at 1280 and ~161px at 1440 (estimates); 16px gives ~123 / ~156. The 8px is the worst case of a 120 s breeze, not the rest position.
- Intro plan calls, approved with the plan but worth a look on screen: phone intro without margin lines (full-width hairlines, as `phone.html`); badge hung against L1, hidden under 64px of room; the spotlight over the stats row only; above 1600px the strip's band bleeds but its letters stay in the sheet; evidence lines capped at 52 characters; plus the spec's own "Builder check answers".
- Push `homepage-removal` and open the PR?
- Keep the hologram below 1280px (controller's ruling in Task 13a), or remove it everywhere (Task 15's phone link would need another surface)?
- Approve the design doc in full (Doto section titles and the grainy hologram were confirmed on 2026-12-10).
- Carried over, still open: `frost.ts` saturates copies shown grayscale; a few weak badge tests; whether to move the borderline controls (card Download/Share, /offcod8 Enter, Show all, dice Roll pill, Watch demo label, filter chips) onto the Button; merging three duplicate public assets (about 45 KB).

## Uncommitted changes

None: everything through `7565bda` and this handoff is committed on `homepage-grid`. Nothing is pushed. The dev server on port 3001 (pid 67708, started before this session at Shashwat's request) may still be running; the visual companion server was stopped.
