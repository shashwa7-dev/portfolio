# Surface paint for the CTAs and stack pills

Date: 2026-12-07. Size: small change (two CSS rules and their tokens; no component API change).

## Intent

Shashwat compared the live tactile paint against a "surface" recipe he pasted (variables from another site's tab/utility buttons) and picked the recipe, column B of `.superpowers/brainstorm/20686-1796647692/content/surface-compare.html`. Softer than the live look: a gradient face, crisp 1px highlight and lip, a translucent ring instead of a solid darker edge, and shadows tinted from the page colours instead of black.

## Approaches (compared side by side)

- **A. Keep the live tactile paint.** Rejected by Shashwat.
- **B. The surface recipe on everything**, solid button included. **Picked.**
- C. Solid button stays tactile, everything soft takes the recipe. Rejected.

## Decisions

1. **Recipe, from the paste.** On every tactile surface, with `--surface-fill` as the input (oklch `color-mix`, token colours as `hsl(var(--x))`):
   - Light: `top = fill 62% + background`, `bottom = fill 94% + foreground`, `highlight = background 85%`, `lip = foreground 7%`, `ring = foreground 12%`, `shadow-sm = foreground 10%`, `shadow-lg = foreground 8%` (each mixed with `transparent` where the paste says so).
   - Dark: `top = fill 92% + foreground`, `bottom = fill 86% + background`, `highlight = foreground 14%`, `lip = background 42%`, `ring = foreground 13%`, `shadow-sm = background 78%`, `shadow-lg = background 55%`.
   - Dark is keyed on `.dark` and `body:has([data-bare])`, the same selector that switches the tokens.
2. **The face** (the paste had no face rule; this is the reading Shashwat saw and picked): `::before` paints `linear-gradient(180deg, top, bottom)` with `box-shadow: inset 0 1px 0 highlight, inset 0 -1px 0 lip, 0 0 0 1px ring, 0 1px 2px shadow-sm, 0 3px 8px -2px shadow-lg`.
3. **Variants.**
   - `secondary` and `outline`: `--surface-fill: var(--secondary)`, ink `--foreground`. They paint the same, as previewed.
   - `default` (solid): `--surface-fill: var(--foreground)`, ink `--background`, with the overrides previewed (light: top = fill 88% + background, bottom = fill, highlight = background 22%, lip = black 25%, ring = foreground 80% + black; dark: top = fill, bottom = fill 86% + background, highlight = white 60%, ring = foreground 70% + background).
   - Icon buttons (`size` `icon*`): ink `--muted-foreground`, `--foreground` on hover.
4. **States.** Hover: `filter: brightness(0.985)` on the face. Press: down 1px (unchanged), shadows drop to `inset 0 1px 2px lip, 0 0 0 1px ring, 0 1px 1px shadow-sm`. Focus ring and `aria-disabled` / `:disabled` handling unchanged.
5. **Stack pills** (`chip-tactile`): the same recipe with `--surface-fill: var(--card)`, no `shadow-lg`, ink `--muted-foreground`. The ring replaces the Tailwind border. The backend and testing tints keep their colour by setting `--surface-fill` (10% tone into card) and a tone-tinted ring through a `data-tone` attribute.
6. **Unchanged:** sizes, 9px corners, the unlayered placement and why, the component API, the CTA list.
7. `--tactile-bevel*` / `--tactile-drop*` tokens are replaced by the `--surface-*` set; docs (`CLAUDE.md`, `docs/design-system.md`) follow.

## Non-goals

No new variants, no size or radius change, no change to which controls are CTAs.

## Left to the builder

Exact token names beyond `--surface-*`, and the hover transition property (`filter` on the face, `--duration-fast` / `--ease-out`).
