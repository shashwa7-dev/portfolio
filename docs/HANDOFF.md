# Handoff

Updated 2026-12-07 (late).

## Where things stand

### Done: tactile CTA button (branch `tactile-cta-button`, off `remove-candy-theme`, not pushed)

Spec `docs/superpowers/specs/2026-12-07-tactile-cta-button-design.md`, plan `docs/superpowers/plans/2026-12-07-tactile-cta-button.md` (all four tasks complete).

| Commit | What |
|---|---|
| `645540a` | Stock shadcn Button (new-york-v4, `radix-ui`); `components.json` iconLibrary `phosphor`; `@radix-ui/react-slot` dropped. |
| `1588708` | The tactile look: `btn-tactile` on `default` / `secondary` / `outline`, paint in an unlayered block in `app/globals.css`; verify check C26. |
| `a94812b` | Every CTA in the spec moved onto `<Button>`; verify check C27. |
| `d2f21d2` | CLAUDE.md convention, design-system doc and skill, the plan. |
| `00a2341` | Review fixes: disabled dim, copyable closing email, sm icon on the book link, stale docs. |

Verified (after `00a2341` unless noted): `npm test` 510/510, `npm run lint` 0 errors (18 old warnings), `npx tsc --noEmit` clean, `./scripts/verify-simplification.sh` all pass (C26 and C27 each seen failing before the fix). On `d2f21d2`: `npm run build` OK, both bundle check scripts exit 0, and `.btn-tactile` sits outside every layer in the built CSS. A fresh reviewer read `72ce468..d2f21d2`: ready to merge, no critical or important findings; its minors were fixed in `00a2341`.

Not done: a look in the browser (Shashwat checks). Worth checking: the hero pair, the closing email and Mint your souvenir, /swoopy, /cv, a blog post footer, a book page and the 404, in light and dark.

### Earlier: Candy theme removed (branch `remove-candy-theme`, 4 commits, not pushed)

See that branch's commits `1f8a353..72ce468`; verified and reviewed in the previous session. `tactile-cta-button` contains it.

### Later the same day (all on `tactile-cta-button`, committed)

- Button corners 9px (`calc(var(--radius) - 3px)`); hero "Get in touch" is `secondary`; hero socials are 32px `outline` icon Buttons.
- Paint is now the "surface" recipe Shashwat picked (spec `docs/superpowers/specs/2026-12-07-surface-cta-paint-design.md`, plan `docs/superpowers/plans/2026-12-07-surface-cta-paint.md`, both done): `--surface-*` in oklch, light and dark, verify check C28.
- Stack pills: one 28px size, `gap-2` rows, same surface on the card colour, no border (it caused a doubled bottom line), tints via `data-tone`.
- Gates after the last commit: tsc clean, lint 0 errors, verify all pass; build and both bundle checks passed after the surface repaint.

## Done: compact starter pack badge (branch `compact-badge`, off `tactile-cta-button`, not pushed)

Spec `docs/superpowers/specs/2026-12-07-compact-badge-design.md`, plan `docs/superpowers/plans/2026-12-07-compact-badge.md` (all three tasks done, built with subagents, each task reviewed, then a whole-branch review and one fix wave).

| Commit | What |
|---|---|
| `9046ba7` | Pure physics: open floor (`Box.floor`), entering balls (`Ball.inside`), `spawnBalls`, `hasFallen`, and `lib/starter-pack/tray.ts` (open, close, step, settle). |
| `655b057` | The paper badge: geometry in `layout.ts` (256 x 368 card units, scale 0.4 to 0.5, so 128 CSS px), new Card, strap and metal clip, hook wired to the tray, old pods/ticket/fonts/themes/assets deleted. `BREEZE.strength` 70 to 88 (the shorter arm stood still). |
| `ea89927`, `214180f` | Bundle check patterns, CLAUDE.md bullet, agent memory line. |
| `216abac` | Review fixes: quick reopen keeps resting bubbles, per-token colour test, badge wording. |

Verified after `216abac`: `npm test` 524/524, tsc clean, lint 0 errors (18 old warnings), verify all pass. After `ea89927`: `npm run build` OK, `check-starter-pack-bundle.sh` and `check-gta6-bundle.sh` exit 0, and the badge patterns match its own lazy chunk (not vacuous).

**Not done, and the merge gate:** Shashwat's hand check on `npm run dev` (port 3001) at 1280px and wider, light and dark: drop-in, breeze (is 88 right?), holding, the button by mouse and keyboard (no drag or poke on press), open, poke, close mid-drop, double-press, reduced motion.

Rulings made during the build (check these):
- Breeze 88 and the lanyard anchor test lengthened to 3600 steps: accepted; the "keeps swaying" test margin is thin (0.146 vs 0.15).
- The eight logo backgrounds load when the badge mounts, not on first open (about 68 KB): left as is.
- A double-press 0.2 to 0.3 s apart can pop a mostly clipped bubble back up onto the floor: accepted as smaller than the old respawn jump.
- Parked for the next plan's first task: the garbled comment at `lib/starter-pack/lanyard.test.ts:12` (should say 2400 steps, about 20 s) and "card" wording left in `bubbles.ts` comments.

## Next: holographic glass strip and the dot mark (design written, awaiting approval)

Spec `docs/superpowers/specs/2026-12-07-badge-holo-glass-design.md`. Picked in the Visual Companion (`.superpowers/brainstorm/27475-1796650374/content/`, `badge-glass.html` option A, `badge-holo-v2.html` "strong" without the lines layer): remove the homepage background brand mark (`BrandBackdrop`, `BrandBackdropFill`, their CSS/tokens, the GTA line, the CLAUDE.md bullet); the figure runs the whole card; the strip is frosted glass (pre-blurred webp via sharp) with a strong holographic foil in the reference palette, no diagonal lines, moved only by transform with the swing and tilt; the dot mark from `brandBitmap.ts` at the top of the strip, its dots etched in a deeper foil. Next step on approval: `superpowers:writing-plans`, then build on `compact-badge`.

## Gotchas learned

- A plain `npx shadcn add <x>` serves **v3** files here (it sees `tailwind.config` in `components.json`). Add from `https://ui.shadcn.com/r/styles/new-york-v4/<x>.json`, then check the `cn` import: the CLI once rewrote it to an npm package named `cn` and installed that.
- The tactile CSS is unlayered, so Tailwind classes passed to a tactile Button cannot change colour, background, border, radius, opacity, position or transition. Layout classes work.
- `components/gta6/track.ts` has an unrelated uncommitted change. Stage by name, never `git add -A components`.

## Open decisions for Shashwat

- Push `remove-candy-theme` and `tactile-cta-button` (stacked) and open PRs, or merge locally?
- Pull any of the borderline controls onto the Button (chat send, card Download/Share, /offcod8 Enter, Show all, dice Roll pill, Watch demo label, filter chips)?
- Merge the three duplicate public assets (about 45 KB)?

## Uncommitted changes

- `components/gta6/track.ts` (unrelated, pre-existing).
