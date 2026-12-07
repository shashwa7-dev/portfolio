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
