# Homepage rebuild, phase 1: removal. Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Delete the Diwali avatar, the spinning photo (spinner, goggles, status ring, clip and audio), GTA 6 mode and the hero phrase cycle, keeping Vice Hunt playable at `/vice-hunt` and today's homepage working, as one PR.

**Architecture:** Pure deletion plus small simplifications in `components/About.tsx`, `components/Footer.tsx` and `components/LocalTime.tsx`. Each removed feature first gets "gone" checks in `scripts/verify-simplification.sh` (they fail), then the code goes (they pass). Vice Hunt's surviving files move from `gta6` naming to `vice-hunt` naming.

**Tech Stack:** Next.js 16 App Router, React 19, TypeScript, Tailwind 4, vitest, bash gate scripts.

**Spec:** `docs/superpowers/specs/2026-12-10-homepage-grid-design.md` (sections "Delivery" and "What goes away"). Phase 2 (the new homepage) gets its own plan after this PR merges.

## Global Constraints

- Branch `homepage-removal` from an up-to-date `master`. Never commit to `master`.
- No em-dashes in any copy, comment or doc you write.
- Never paste literal easings or durations into components (repo rule); when a token loses its last reader, delete it from both `lib/motionVariants.ts` and `app/globals.css`.
- Search before deleting anything not listed here: delete a file only when nothing imports it after the task.
- Keep: `components/card/dice/diceSound.ts` and `public/audio/card-reveal.mp3`; `public/gta6/` (Vice Hunt's assets, the path stays as it is); `games/vice-hunt/`; `components/common/youtube.ts` (Vice FM uses it); `components/LocalTime.tsx`.
- Every task ends green on: `bash scripts/verify-simplification.sh`, `npx tsc --noEmit`, `npm run lint`, `npm test`.
- Update `CLAUDE.md` in the same task as the code it describes. `data/agent-memory.md` does not mention these features today (checked); leave it unless a task adds a mention.
- Skip browser automation; Shashwat checks visuals himself.
- Commit messages end with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Review Focus

1. `/vice-hunt` opened directly in a fresh tab: the game loads, Vice FM plays, Esc pauses, "Back to site" returns home. Nothing it imports was deleted.
2. `/dev/radio` under `npm run dev`: Save still rewrites the playlist file at its new path (`playlistFile.ts` names the path in a comment and the API routes name it in code).
3. The hero on a 390px phone and on desktop: the line "Hi, I am (photo) Shashwat ✓" still fits one line and the photo still has its "Open to work" tooltip on hover and keyboard focus.
4. A visitor who presses F on the homepage: nothing happens (no stray listener left behind).
5. The homepage first load: no Vice Hunt code in it (the renamed bundle check).

Each line is pinned by a step in the task that owns it (Tasks 2, 3, 4, 5).

---

### Task 1: Diwali avatar removed

**Files:**
- Delete: `components/diwali/` (whole folder), `lib/diwali.ts`, `lib/diwali/` (whole folder, tests included), `scripts/check-diwali-bundle.sh`
- Modify: `components/About.tsx` (drop the `DIWALI_ENABLED` import and both branches, keeping the `SpinAvatar` side), `lib/motionVariants.ts` (`ease.diwaliFlight`, `ease.diwaliDrop`, every `duration.diwali*`), `app/globals.css` (`--duration-diwali-*`, `--ease-diwali-*`), `scripts/verify-simplification.sh`, `CLAUDE.md`
- Test: `scripts/verify-simplification.sh`

**Interfaces:** none produced. Task 3 removes check C25, which still reads `lib/diwali.ts`: in this task, replace C25's `if` block with nothing (it compares two flags and one of them is gone).

- [ ] **Step 1: Create the branch**

Run: `git switch master && git pull --ff-only && git switch -c homepage-removal`
Expected: `Switched to a new branch 'homepage-removal'`

- [ ] **Step 2: Add the failing checks** in `scripts/verify-simplification.sh`, replacing the C22 line:

```bash
# C22: the Diwali avatar is deleted (2026-12-10, homepage rebuild phase 1).
absent C22 "Diwali components gone"     components/diwali
absent C22 "Diwali lib gone"            lib/diwali
absent C22 "Diwali flag gone"           lib/diwali.ts
count C22 "no Diwali references"        0 grep -rEoh "DIWALI_ENABLED|diwali" --include=*.tsx --include=*.ts --include=*.css app components lib
```

Also delete the C25 `if ... fi` block.

- [ ] **Step 3: Run it to see the new checks fail**

Run: `bash scripts/verify-simplification.sh | grep C22`
Expected: four `FAIL  C22` lines.

- [ ] **Step 4: Delete the files and simplify `About.tsx`** so the photo is always the `SpinAvatar` branch and the tooltip always shows the spin hint. Remove the Diwali tokens from `lib/motionVariants.ts` and `app/globals.css`. Delete `scripts/check-diwali-bundle.sh` and any `package.json` script that calls it.

- [ ] **Step 5: Update `CLAUDE.md`**: delete the "Diwali avatar" bullet; in the "GTA 6 mode" bullet delete the sentence "It must never be on together with `DIWALI_ENABLED` (verify check C25)."; in "Hero intro line and goggles" drop any Diwali mention.

- [ ] **Step 6: Run the gates**

Run: `bash scripts/verify-simplification.sh && npx tsc --noEmit && npm run lint && npm test`
Expected: `All checks pass.`, no type errors, lint clean, all tests pass.

- [ ] **Step 7: Commit**

```bash
git add -A components/diwali lib/diwali lib/diwali.ts scripts components/About.tsx lib/motionVariants.ts app/globals.css CLAUDE.md package.json
git commit -m "Remove the Diwali avatar"
```

### Task 2: The spinning photo becomes a plain photo

**Files:**
- Delete: `components/common/SpinAvatar.tsx`, `components/common/spinSound.ts`, `components/common/Goggles.tsx`, `components/AvatarHover.tsx`, `public/video/spin-me-round.webm`, `public/video/spin-me-round.mp4`, `public/audio/mat-kar-lala.mp3`
- Modify: `components/About.tsx`, `lib/motionVariants.ts` (`duration.gogglesOn`, `gogglesOff`, `gogglesGlint`), `app/globals.css` (`--duration-goggles-*`, `--ease-goggles-*`, `--duration-status-ring`, `--duration-spin-clip`, `--ease-spin-clip`, `.status-ring`, `@keyframes status-ring-turn`, `.spin-clip`, the whole "Hero goggles" block), `scripts/verify-simplification.sh`, `CLAUDE.md`
- Test: `scripts/verify-simplification.sh`

**Interfaces:**
- Produces: the hero photo as a plain `next/image` of `public/images/avatar.png` (grayscale is phase 2's concern; keep today's look), wrapped in the existing `Tooltip` with content "Open to work" only.
- Leave for Task 3: the `.wanted-meter` rules in `globals.css` (GTA 6).

- [ ] **Step 1: Add the failing checks** (new id C31, after C30):

```bash
# C31: the spinning hero photo is deleted (2026-12-10, homepage rebuild phase 1).
absent C31 "SpinAvatar gone"            components/common/SpinAvatar.tsx
absent C31 "spin sound gone"            components/common/spinSound.ts
absent C31 "Goggles gone"               components/common/Goggles.tsx
absent C31 "AvatarHover gone"           components/AvatarHover.tsx
absent C31 "spin clip gone"             public/video/spin-me-round.webm
absent C31 "scold audio gone"           public/audio/mat-kar-lala.mp3
count C31 "no spinner references"       0 grep -rEoh "SpinAvatar|spinSound|Goggles|AvatarHover|status-ring|spin-clip|goggles" --include=*.tsx --include=*.ts --include=*.css app components lib
```

- [ ] **Step 2: Run it to see them fail**

Run: `bash scripts/verify-simplification.sh | grep C31`
Expected: seven `FAIL  C31` lines.

- [ ] **Step 3: Replace the photo in `About.tsx`.** The `TooltipTrigger asChild` child becomes a focusable `<span tabIndex={0}>` (so keyboard users still reach the tooltip) holding a round `next/image` at the same em size and rotation as before, plus the existing amber live dot. No ring, no button, no click handler. The tooltip content is just "Open to work". Delete the files listed above, the CSS and the tokens; if `public/video/` is then empty, delete the folder.

- [ ] **Step 4: Check the F key is gone**

Run: `grep -rnE "key === \"f\"|key === 'f'|\"KeyF\"" components app lib`
Expected: no output.

- [ ] **Step 5: Update `CLAUDE.md`**: rewrite "Hero intro line and goggles" to: the hero opens with "Hi, I am (photo) Shashwat ✓"; the photo is a small round static image with an "Open to work" tooltip and an amber live dot; the spinner, goggles, status ring, clip and audio were deleted on 2026-12-10 (verify check C31) and must not come back. Keep the two mono lines sentence about role, BLR time and the live glyph.

- [ ] **Step 6: Run the gates**

Run: `bash scripts/verify-simplification.sh && npx tsc --noEmit && npm run lint && npm test`
Expected: all pass.

- [ ] **Step 7: Commit**

```bash
git add -A components public/video public/audio/mat-kar-lala.mp3 lib/motionVariants.ts app/globals.css scripts/verify-simplification.sh CLAUDE.md
git commit -m "Replace the spinning hero photo with a plain one"
```

### Task 3: GTA 6 mode removed, Vice Hunt kept under its own name

**Files:**
- Delete: `components/gta6/FooterPalm.tsx`, `FooterPalm.module.css`, `GtaMode.tsx`, `GtaModeMount.tsx`, `HuntControl.tsx`, `HuntControl.module.css`, `RadioPill.tsx`, `RadioPill.module.css`, `focusAfterMode.ts`, `lazy.tsx`, `modStyles.ts`, `useDesktop.ts`, `useGtaMode.ts` (all in `components/gta6/`); `lib/gta6/stars.ts`, `lib/gta6/store.ts` and their tests; `lib/gta6.ts`
- Move (`git mv`, then fix imports): everything left in `components/gta6/` to `components/vice-hunt/` (same relative layout: `game/`, `scene/`, `Radio*`, `radioParts.tsx`, `track.ts`, `useMusic.ts`, `ViceHuntRoute*`); everything left in `lib/gta6/` to `lib/vice-hunt/`
- Modify: `components/About.tsx` (drop `GtaModeMount`, `GTA6_ENABLED`, and the "relative isolate" comment about the backdrop), `components/Footer.tsx` (drop `FooterPalm`; add a plain "Play Vice Hunt" link to `/vice-hunt` in the footer's existing link list, same style as its neighbours), `components/LocalTime.tsx` (drop `GTA6_ENABLED` and the "Vice City" label: always `location.code`), `app/vice-hunt/page.tsx`, `app/dev/radio/page.tsx`, `app/api/dev/playlist/route.ts`, `app/api/dev/playlist/pr/route.ts`, `components/dev/RadioEditor.tsx`, `lib/vice-hunt/playlistFile.ts` (path comment), `games/vice-hunt/README.md`, `scripts/og/vice-hunt.html` (only if it names source paths), `app/globals.css` (`.wanted-meter` rules, GTA mode hero tokens whose only readers were deleted; keep Vice Hunt scene, game, radio tokens and fix their path comments), `lib/motionVariants.ts` (same rule), `scripts/verify-simplification.sh`, `CLAUDE.md`
- Rename: `scripts/check-gta6-bundle.sh` to `scripts/check-vice-hunt-bundle.sh`
- Test: `scripts/verify-simplification.sh`, `scripts/check-vice-hunt-bundle.sh`

**Interfaces:**
- Consumes: nothing from Tasks 1 to 2.
- Produces: import paths `@/components/vice-hunt/...` and `@/lib/vice-hunt/...` (phase 2's footer links to `/vice-hunt` only, never imports these).

- [ ] **Step 1: Add the failing checks**, replacing the C23 and C24 lines:

```bash
# C23: GTA 6 mode is deleted (2026-12-10); Vice Hunt lives on at /vice-hunt.
absent C23 "GTA6 components gone"       components/gta6
absent C23 "GTA6 lib gone"              lib/gta6
absent C23 "GTA6 flag gone"             lib/gta6.ts
count C23 "no GTA6 mode references"     0 grep -rEoh "GTA6_ENABLED|VICE_HUNT_ENABLED|GtaMode|FooterPalm|data-mod|wanted-meter|components/gta6|lib/gta6" --include=*.tsx --include=*.ts --include=*.css app components lib games
# C24: Vice Hunt survives the GTA 6 removal.
count C24 "Vice Hunt route kept"        1 grep -l "ViceHuntRoute" app/vice-hunt/page.tsx
```

- [ ] **Step 2: Run it to see C23 fail and C24 pass**

Run: `bash scripts/verify-simplification.sh | grep -E "C2[34]"`
Expected: four `FAIL  C23` lines, one `PASS  C24`.

- [ ] **Step 3: Delete the GTA 6 mode files**, then move what is left with `git mv` and rewrite every import (`rg -l "components/gta6|lib/gta6" app components lib games scripts` must end empty). Edit `About.tsx`, `Footer.tsx`, `LocalTime.tsx` as listed. Delete tokens and CSS whose only readers were deleted files; fix path comments on the kept ones.

- [ ] **Step 4: Rename and trim the bundle check.** In `scripts/check-vice-hunt-bundle.sh`: drop the `--off` branch, keep the chunk and stylesheet loops, keep `pattern='xAgUYyosqVM|IeqQ-UWgxuY|/gta6/wallpapers|startHunt|preloadHunt|vice-hunt'` (the YouTube ids are Vice FM's; read `components/vice-hunt/track.ts` and keep the pattern in step with its first two ids), and drop `css_pattern`'s `data-mod` alternatives (keep `anton-latin` if the game still loads that font, otherwise drop the CSS check). Update its header comment and failure message to name Vice Hunt.

- [ ] **Step 5: Update docs.** `CLAUDE.md`: replace the "GTA 6 mode" bullet with a short "Vice Hunt" bullet: the game lives in `games/vice-hunt/` (its own package, reached only through `import("@games/vice-hunt")`), the route is `app/vice-hunt/page.tsx` rendering `components/vice-hunt/ViceHuntRoute.tsx`, the in-game UI is `components/vice-hunt/game/`, Vice FM is `PLAYLIST` in `components/vice-hunt/track.ts` and `/dev/radio` edits it under `npm run dev` only, assets stay in `public/gta6/`, `scripts/check-vice-hunt-bundle.sh` must pass after `npm run build`; keep the existing paragraph's creature, rig, health, pause and dev-query details, with paths updated; state that GTA 6 mode (the hero restyle, the star meter, the footer palm, the flags) was deleted on 2026-12-10 (check C23). Update the "Starter pack badge" bullet's sentence about the badge being hidden in GTA mode. `games/vice-hunt/README.md`: update paths.

- [ ] **Step 6: Pin Review Focus 2.** Run: `rg -n "track.ts" app/api/dev lib/vice-hunt components/dev`
Expected: every path names `components/vice-hunt/track.ts`.

- [ ] **Step 7: Run the gates**

Run: `bash scripts/verify-simplification.sh && npx tsc --noEmit && npm run lint && npm test`
Expected: all pass.

- [ ] **Step 8: Commit**

```bash
git add -A components lib app games scripts CLAUDE.md
git commit -m "Remove GTA 6 mode; keep Vice Hunt at /vice-hunt"
```

### Task 4: The hero phrase is static

**Files:**
- Delete: `components/common/HeroPhrase.tsx`, `lib/heroPhrases.ts`, `lib/heroPhrases.test.ts`
- Modify: `components/About.tsx` (render the phrase "ship and scale" as plain italic text in the same span styling), `lib/motionVariants.ts` (`duration.phraseStart`, `phraseHold`, `phraseSwapVariants`, `phraseWordVariants`; keep `blurSwapVariants` if anything else uses it), `app/globals.css` (`--duration-phrase-start`, `--duration-phrase-hold`), `scripts/verify-simplification.sh`, `CLAUDE.md`
- Test: `scripts/verify-simplification.sh`

- [ ] **Step 1: Add the failing checks** (C32):

```bash
# C32: the hero phrase cycle is deleted (2026-12-10, homepage rebuild phase 1).
absent C32 "HeroPhrase gone"            components/common/HeroPhrase.tsx
absent C32 "hero phrases gone"          lib/heroPhrases.ts
count C32 "no phrase cycle references"  0 grep -rEoh "HeroPhrase|HERO_PHRASES|phraseSwapVariants|phraseWordVariants|phraseStart|phraseHold|duration-phrase" --include=*.tsx --include=*.ts --include=*.css app components lib
```

Keep check C09 (`wordCycle`) as it is.

- [ ] **Step 2: Run it to see them fail**

Run: `bash scripts/verify-simplification.sh | grep C32`
Expected: three `FAIL  C32` lines.

- [ ] **Step 3: Make the phrase static and delete the files, variants and tokens.** Confirm the hero still marks its headline with `data-badge-line` (the badge measures it; phase 2 replaces that).

- [ ] **Step 4: Update `CLAUDE.md`**: delete the "Intro phrase cycle" bullet; in the source-of-truth table change `About.tsx`'s row to "headline (with the static phrase)"; note in one line under the hero bullet that the phrase cycle was deleted on 2026-12-10 (check C32).

- [ ] **Step 5: Run the gates**

Run: `bash scripts/verify-simplification.sh && npx tsc --noEmit && npm run lint && npm test`
Expected: all pass.

- [ ] **Step 6: Commit**

```bash
git add -A components lib app/globals.css scripts/verify-simplification.sh CLAUDE.md
git commit -m "Make the hero phrase static"
```

### Task 5: Build gates, docs and the PR

**Files:**
- Modify: `docs/HANDOFF.md` (create if missing)
- Add to the branch: `docs/superpowers/specs/2026-12-10-homepage-grid-design.md`, `docs/superpowers/specs/2026-12-10-homepage-grid/`, this plan

- [ ] **Step 1: Sweep for leftovers**

Run: `rg -n "gta6|GTA 6|diwali|Diwali|SpinAvatar|goggles|HeroPhrase|spin-me-round|mat-kar" --glob '!docs/**' --glob '!public/gta6/**' --glob '!node_modules/**' .`
Expected: no output except `public/gta6` asset URLs inside `components/vice-hunt` and `scripts/og/vice-hunt.html`. Fix anything else.

- [ ] **Step 2: Production build and bundle checks**

Run: `npm run build && bash scripts/check-vice-hunt-bundle.sh && bash scripts/check-starter-pack-bundle.sh`
Expected: build succeeds; both scripts exit 0.

- [ ] **Step 3: Pin Review Focus 1 and 3 statically.** Confirm `.next/server/app/vice-hunt.html` (or the route's prerender) exists after the build, and that `components/About.tsx` still has one `<h1>` containing "Hi, I am" and "Shashwat".

Run: `ls .next/server/app | grep -i vice; grep -c "<h1" components/About.tsx`
Expected: a vice-hunt entry; `1`.

- [ ] **Step 4: Run the full gates one last time**

Run: `bash scripts/verify-simplification.sh && npx tsc --noEmit && npm run lint && npm test`
Expected: all pass.

- [ ] **Step 5: Request a whole-branch review** with superpowers:requesting-code-review; fix what it finds.

- [ ] **Step 6: Commit the spec, mockups, plan and handoff**

```bash
git add docs/superpowers/specs/2026-12-10-homepage-grid-design.md docs/superpowers/specs/2026-12-10-homepage-grid docs/superpowers/plans/2026-12-10-homepage-removal.md docs/HANDOFF.md
git commit -m "Homepage rebuild: design, phase 1 plan and handoff"
```

- [ ] **Step 7: Ask Shashwat before pushing and opening the PR** (title "Homepage rebuild, phase 1: remove GTA 6 mode, Diwali, the spinner and the phrase cycle"; body lists what went, that Vice Hunt stays at `/vice-hunt` with a footer link, the gates run with their results, and ends with `🤖 Generated with [Claude Code](https://claude.com/claude-code)`).
