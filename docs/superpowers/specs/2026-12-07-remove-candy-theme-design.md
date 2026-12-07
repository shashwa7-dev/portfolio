# Remove the Candy theme

Date: 2026-12-07. Size: a project (wide but mechanical). Runs before the tactile CTA button (`2026-12-07-tactile-cta-button-design.md`).

## Intent

The site has two themes, light and dark. Candy has been switched off by `CANDY_ENABLED = false` and its styles kept "in case". Shashwat wants every trace removed, so the codebase only carries what the site shows, and the CTA migration that follows does not have to carry dead `candy:` classes along.

## Approaches

- **A. Delete everything Candy, keep one generic guard.** Picked. Any stored theme value that is not `light` or `dark` (an old `candy` included) resolves to the system theme, as an ordinary "unknown value" rule with no Candy name in it.
- B. Delete everything including the guard. Rejected: a visitor with `candy` in storage could load with no valid theme.
- C. Keep the styles, delete only the switch. Rejected: that is today's state.

## What goes

- **Classes:** every `candy:` utility (349 uses across ~77 files), and the Candy-only helpers `sticker`, `sticker-sm`, `sticker-flat`, `sticker-hover`, and the `tilt-*` / `tilt-md-*` classes (their CSS exists only under `[data-theme="candy"]`). Class strings are cleaned so no double spaces or empty `cn()` arguments are left.
- **Code:** `lib/candy.ts` and `lib/candy.test.ts`; callers of `tilt`, `tiltMd`, `tint` and their constants. In `lib/theme.ts`: `CANDY_ENABLED`, `"candy"` in the theme list, the `treat` toggle icon, the candy branch of the inline script. `lib/commandData.ts`: the "Candy theme" action. Candy cases in `lib/theme.test.ts` become "unknown value" cases. Any `treat` icon component that becomes unused.
- **Styles and config:** the Candy block(s) and every `[data-theme="candy"]` rule in `app/globals.css` (including the sticker/tilt rules and `--candy-*` / `--sticker-*` tokens); in `tailwind.config.ts` the `candy` variant, the `candy-*` colours, the sticker radii, and the safelist note for `lib/candy.ts`.
- **Gates and docs:** verify check C18 (`CANDY_ENABLED = false`) is replaced by a check that no `candy` remains in `app/`, `components/`, `lib/`, `tailwind.config.ts`. The Candy bullet in `CLAUDE.md`, Candy sections in `docs/design-system.md` and `.claude/skills/design-system/SKILL.md`, and Candy mentions in `data/agent-memory.md` if any. Old specs and plans under `docs/superpowers/` stay as history.

## Non-goals

- No visual change to light or dark. Any rule that styled light or dark is kept even if it sat near Candy code.
- Theme toggle behaviour for light/dark is unchanged.
- GTA 6 and Diwali flags are untouched (check C25 stays).

## Constraints

- Gates: `npm test`, `npm run lint`, `npm run build`, `scripts/verify-simplification.sh`, `scripts/check-gta6-bundle.sh`, `scripts/check-starter-pack-bundle.sh`. Shashwat checks the look himself.
- Its own branch (`remove-candy-theme`) off `master`; the uncommitted `components/gta6/track.ts` change is not part of it.

## Left to the builder

How to split the class clean-up across subagents (by directory), and the exact grep for the new verify check.
