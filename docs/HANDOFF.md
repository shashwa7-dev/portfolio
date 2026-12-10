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

1. Shashwat approves pushing `homepage-removal` and opening the PR (title "Homepage rebuild, phase 1: remove GTA 6 mode, Diwali, the spinner and the phrase cycle").
2. After it merges, start a new session with:

> Read docs/HANDOFF.md first, then write the phase 2 plan from docs/superpowers/specs/2026-12-10-homepage-grid-design.md with superpowers:writing-plans.

Read first, in order: this file; the design doc in full; `CLAUDE.md` bullets "Vice Hunt", "Hero intro line", "Starter pack badge", "No rails, no bands", the dock bullet.

## Gotchas learned

- In Next 16, `next/image`'s `priority` is deprecated: use `loading="eager"` (or `fetchPriority`); see `node_modules/next/dist/docs/01-app/03-api-reference/02-components/image.md`.
- The leftover sweep regex and C31 had no `spin`, so the `?` overlay's "Spin the photo" entry (`lib/shortcutsData.ts`) survived until the final review. When deleting a feature, grep its user-facing labels too, not only its identifiers.
- A plain `npx shadcn add <x>` serves **v3** files here. Add from `https://ui.shadcn.com/r/styles/new-york-v4/<x>.json`, then check the `cn` import.
- The tactile CSS is unlayered, so Tailwind classes passed to a tactile Button cannot change colour, background, border, radius, opacity, position or transition. Layout classes work.
- `scripts/verify-simplification.sh` helpers: `absent ID "label" path` and `count ID "label" N cmd...`.
- Vice Hunt's assets stay in `public/gta6/` on purpose (the OG card and CSS URLs point there); `--duration-gta-*` token names stay too.
- The `/dev/radio` editor rewrites `components/vice-hunt/track.ts` by path; its "Create update PR" needs that path on a pushed ref, so it works once this branch merges.
- `public/audio/card-reveal.mp3` is the visitor card's chime, not the spinner's.

## Open decisions for Shashwat

- Push `homepage-removal` and open the PR?
- Approve the design doc in full; confirm Doto section titles and the grainy hologram.
- Carried over, still open: the badge toggle shows "HIDE" while its accessible name stays "Show what I shipped" (WCAG 2.5.3); the badge mounts before `<About>`, so its controls come first in tab order; `frost.ts` saturates copies shown grayscale; a few weak badge tests; whether to move the borderline controls (card Download/Share, /offcod8 Enter, Show all, dice Roll pill, Watch demo label, filter chips) onto the Button; merging three duplicate public assets (about 45 KB).

## Uncommitted changes

None after the docs commit on `homepage-removal`. Nothing is pushed.
