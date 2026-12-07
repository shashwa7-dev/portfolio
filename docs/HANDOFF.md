# Handoff

Updated 2026-12-07.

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

## In progress: compact starter pack badge (brainstorming, nothing built)

Shashwat wants the hanging starter pack card (`lib/starter-pack/config.ts`, `components/starter-pack/`) simplified and made **very compact and smaller**: only the figure (mascot), **OFFCOD8** as the name, essential information only, and the shipped-logo bubbles reduced to **one small tactile button on the card**. Reference: a black ID-badge hard case on an orange strap (slot at the top, two screws, light panels in a grid, big lowercase "beyond." name, a vertical "07" with an orange dot). Use the Visual Companion for the redesign.

- Second reference: a light ID card with the photo as a cover (cropped portrait), a notched name panel, role + ID in the foot, a black strap with a metal clip, and a black back card with the brand sideways. He wants the figure zoomed in as a cover (not the whole figure), and colours from the site's tokens. On screen now: `.superpowers/brainstorm/20686-1796647692/content/badge-layouts.html`, six layouts (1 cover + notched panel, 2 full-bleed cover, 3 two cards, 4 framed window, 5 side strip, 6 round portrait) x three token-only colour sets (Paper + ink, Ink, Amber), with crop zoom/height sliders. Waiting on his pick. (The earlier `badge-compact.html` A/B/C sheet is superseded.)
- **Picked: layout 5 (side strip: OFFCOD8 runs up a narrow strip, the rest is the figure cropped cap-to-waist so the offcod8 T-shirt shows) in Paper + ink** (paper card, white/secondary, ink type, amber 700 accent, ink strap, metal clip).
- The button must show **everything in today's SHIPPED bubbles** (all eight logos). He chose: the bubbles **drop naturally into the figure side, above the figure** (z-index over it, figure not faded), settle at the bottom with physics; press again and the floor opens and they fall out. Trial on screen: `badge-drop.html` (verlet sim in the 98x184 window). Waiting on his reaction, then the short design doc.
- Lanyard physics, the drop-in, desktop-only and the bundle check stay. Drops (unless he says otherwise): pods, ticket/QR, warning line, greeting, stamp, subtitle.
- He also wants pressing a dropped ball to keep today's poke-and-bounce physics. Everything else he approved.
- **Design written:** `docs/superpowers/specs/2026-12-07-compact-badge-design.md`, waiting on his approval. Next: on approval, `superpowers:writing-plans` for it, then build (the starter pack rules in `CLAUDE.md` apply: pure tested physics in `lib/starter-pack/`, bundle check, no clack in tests).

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
