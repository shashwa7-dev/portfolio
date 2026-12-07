# Tactile CTA button

Date: 2026-12-07. Size: small change (one component, then a migration of its callers).

## Intent

Every call to action on the site gets one tactile look (a filled face, a soft bevel, a dark edge, a 1px press), taken from a reference button Shashwat shared. Today the CTAs are hand-rolled class strings that each drift (hero ~42px, Copy 36px, Download PDF ~28px), and the shadcn Button is used in two places only. The shadcn Button becomes the one source of the CTA look.

## Approaches

- **A. Re-download the shadcn Button (Radix) and restyle it; move every CTA onto it.** Picked. One component, typed variants, `asChild` for links, a later style change is one file.
- B. A separate `TactileButton` beside the shadcn one. Rejected: two button systems, and the drift comes back.
- C. A global `.btn-tactile` class only. Rejected: no typed variants or sizes, and callers keep hand-rolling the rest.
- Base UI instead of Radix: rejected by Shashwat. The rest of `components/ui/` is Radix.

## Decisions

1. **Download first.** `npx shadcn@latest add button --overwrite` (style `new-york`, Radix). This gives the current v4 file (the code Shashwat pasted: `Slot` from `radix-ui`, `data-slot`, `data-variant`, `data-size`) and adds the `radix-ui` package. Commit point before any restyle, so the stock file is in history.
2. **Restyle that file** with the tactile look, as previewed (`.superpowers/brainstorm/.../cta-tactile-all.html`):
   - The paint (fill, bevel, edge, drop shadow) sits on a `::before` layer behind the label, driven by `--fill`, `--ink`, `--edge`. The CSS lives in `app/globals.css` beside the other component styles; the button's classes select it.
   - Variants, from the reference: `default` (fill = foreground, ink = background), `secondary` (fill = secondary), `outline` (fill = background, edge = border-strong). `ghost`, `link` and `destructive` stay as flat shadcn variants (nothing on the site uses them as CTAs today, but the API keeps them).
   - Sizes: `sm` 32px, `default` 36px, `icon` 36px. The hero uses `default` (Shashwat chose 36px over today's 42px).
   - Corners: `calc(var(--radius) - 3px)`, which is 9px here (between `rounded-md` 10px and `rounded-sm` 8px). Changed from the preview's 15px by Shashwat after seeing it live: too round.
   - Hover: fill moves 7% towards the ink. Press: down 1px, bevel flattens to a slight inset. Focus: a ring 4px outside.
   - Dark mode follows the tokens: the solid button is light ink with a darker edge, as previewed.
3. **Migrate these CTAs** onto `<Button>` (links via `asChild`): homepage hero (2), homepage closing (email, Mint your souvenir), 404 (2, already on Button), /swoopy (Chrome Web Store, See it in action, Buy me a coffee), /cv Download PDF, blog footer Copy and View markdown, book page Buy link (already on Button via `common/Link.tsx`).

## Non-goals

- Borderline controls stay as they are: chat send, card Download/Share icon buttons, /offcod8 Enter, Show all toggle. Also out: the dice Roll pill, the Watch demo overlay label, the project filter chips. (My call; Shashwat can pull any of them in.)
- No loading or success states (no spinner, no "Saved"): the look only.
- Badge and Accordion clean-up: separate change.
- No Candy styling: the Candy theme is removed entirely first, in its own change (`2026-12-07-remove-candy-theme-design.md`), so this change starts from a light/dark-only codebase.

## Constraints

- Repo rules: no literal easings or durations (use tokens from `lib/motionVariants.ts` / `app/globals.css`), no `text-[Npx]` (the stock file's `text-[0.8rem]` and `rounded-[min(...)]` go), Phosphor icons only, no em-dashes in copy.
- `components.json` `iconLibrary` says `lucide`; set it to Phosphor-compatible or leave a note, so the CLI does not pull lucide in.
- Gates: `npm run lint`, `npm run build`, `scripts/verify-simplification.sh`. Shashwat checks the look in the browser himself.

## Left to the builder

Exact token names for the button's press duration and easing (reuse `--duration-fast` / `--ease-out` if they fit), and whether the `::before` rule is keyed on `[data-slot=button]` or a class.
