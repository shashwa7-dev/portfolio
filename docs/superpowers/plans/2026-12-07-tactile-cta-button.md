# Tactile CTA Button Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** One tactile look for every call to action, owned by `components/ui/button.tsx`, with the listed CTAs moved onto it.

**Architecture:** Re-download the stock shadcn Button (Radix), commit it untouched, then restyle: the three tactile variants (`default`, `secondary`, `outline`) add a `btn-tactile` class whose paint (fill, bevel, edge, shadow) lives on a `::before` layer in an **unlayered** block of `app/globals.css`, driven by `--fill` / `--ink` / `--edge`. Sizes stay Tailwind classes in the cva. Callers switch to `<Button>` (links via `asChild`).

**Tech Stack:** Next.js 16, React 19, Tailwind 4 (`tailwind.config.ts`), shadcn `new-york` + Radix, class-variance-authority, Phosphor icons.

**Spec:** `docs/superpowers/specs/2026-12-07-tactile-cta-button-design.md`. Reference look: `.superpowers/brainstorm/2568-1796643695/content/cta-tactile-all.html` (git-ignored; its `.tb` rules are the source of every paint value below).

## Global Constraints

- No literal easings or durations: transitions use `var(--duration-fast)` and `var(--ease-out)` (spec: "reuse `--duration-fast` / `--ease-out` if they fit"; they do).
- No `text-[Npx]`, no `text-[0.8rem]`, no `rounded-[min(...)]` in the Button. Every size uses `text-sm` (13px on this scale; it has no 14px step).
- Phosphor icons only; `components.json` `iconLibrary` must not be `lucide`.
- No em-dashes in copy. Light and dark only.
- Gates after every task touching `app/`, `components/`, `lib/`: `npm run lint`, `npx tsc --noEmit`, `./scripts/verify-simplification.sh`; `npm run build` plus `./scripts/check-gta6-bundle.sh` and `./scripts/check-starter-pack-bundle.sh` at the end.
- Stage by name. `components/gta6/track.ts` has an unrelated uncommitted change: never stage it.
- Shashwat checks the look in the browser himself: no browser verification steps.

## Decisions left to the builder by the spec

- Press timing: `--duration-fast` (150ms) and `--ease-out`.
- The `::before` rule is keyed on the class `btn-tactile` (added by the cva for the three tactile variants), with `[data-variant]` / `[data-size]` from the stock v4 file picking fill and size-specific values.
- The block is **outside every `@layer`**, like the Dock block. Reason: the global unlayered `a { transition: opacity ... }` and `a:hover { opacity: 0.9 }` (globals.css ~536) beat anything layered, so a layered rule would lose the press transition on every `asChild` link and dim it on hover. The block also sets `a.btn-tactile:hover { opacity: 1 }`.

## Review Focus

1. **Link CTAs (asChild `<a>` / next `<Link>`)**: hover must not dim to 0.9 and the press must still animate. Covered by the unlayered block and the `a.btn-tactile:hover` rule (Task 2, Step 3).
2. **Callers passing size overrides** (`h-fit`, `px-2.5 py-1` on the book page) silently defeat the button's height. Task 3 drops them; the C27 check in Task 3 fails if `h-fit` reappears beside `LinkCTA`.
3. **Swoopy "Coming soon" span** (`aria-disabled`): no hover fill and no press on a non-control. Covered by `:not([aria-disabled="true"])` on the hover and active rules (Task 2, Step 3).
4. **Dark mode**: fill/ink read `--foreground` / `--background` HSL triplets, so the solid button flips to light ink with a darker edge without a dark-only rule. Task 2 Step 3 writes the tokens as `hsl(var(--x))`, never hex.
5. **Reduced motion**: the global reduce rule limits transitions to colour properties, so the 1px press becomes an instant jump, which is fine. Nothing extra to add; listed so no one adds a motion-only override.

---

### Task 1: Stock shadcn Button

**Files:**
- Modify: `components.json` (`iconLibrary`)
- Replace: `components/ui/button.tsx` (by the CLI)
- Modify: `package.json`, `package-lock.json` (by the CLI: adds `radix-ui`)

- [ ] **Step 1:** Branch `tactile-cta-button` off `remove-candy-theme` (the Candy-free tree; merging that branch stays Shashwat's call).
- [ ] **Step 2:** Set `"iconLibrary": "phosphor"` in `components.json`. If the CLI rejects that value, use `"radix"` and say why in the commit message.
- [ ] **Step 3:** Run `npx shadcn@latest add button --overwrite --yes`. Expected: `components/ui/button.tsx` rewritten (v4 shape: `Slot` from `radix-ui`, `data-slot="button"`, `data-variant`, `data-size`), `radix-ui` added to dependencies, nothing else in the tree changed. Check with `git status --short`; revert anything the CLI touched outside these files.
- [ ] **Step 4:** If no file imports `@radix-ui/react-slot` any more (`grep -rn react-slot app components lib`), `npm uninstall @radix-ui/react-slot`.
- [ ] **Step 5:** `npx tsc --noEmit` passes (callers: `app/not-found.tsx`, `components/common/Link.tsx`). Fix `Link.tsx`'s prop types here if the stock file dropped `ButtonProps`: type `variant` and `size` as `React.ComponentProps<typeof Button>["variant" | "size"]`.
- [ ] **Step 6:** Commit the stock file as-is (stock `text-[...]` / `rounded-[min(...)]` may fail C01-style greps only if they match `text-\[[0-9.]+px\]`; it is fine for this commit to carry them, Task 2 removes them).

```bash
git add components.json components/ui/button.tsx components/common/Link.tsx package.json package-lock.json
git commit -m "Button: re-download the stock shadcn Button (Radix)"
```

### Task 2: The tactile look

**Files:**
- Modify: `components/ui/button.tsx`
- Modify: `app/globals.css` (new unlayered block, after the Dock block)
- Modify: `scripts/verify-simplification.sh` (new check C26)

**Interfaces:**
- Produces: `Button` with `variant: "default" | "secondary" | "outline" | "ghost" | "link" | "destructive"`, `size` including at least `"default" | "sm" | "lg" | "icon"` (keep whatever extra stock sizes the v4 file has), `asChild?: boolean`; `buttonVariants`. Tactile variants render `data-variant`, `data-size` and the class `btn-tactile`.

- [ ] **Step 1: Write the failing check.** Add C26 under a new "Button" heading in `verify-simplification.sh`:

```bash
echo ""
echo "Button"
count C26 "no arbitrary values in Button" 0 grep -rEoh "text-\[|rounded-\[|scale-\[" components/ui/button.tsx
count C26 "shadcn CLI not on lucide"      0 grep -rEoh '"iconLibrary": "lucide"' components.json
```

- [ ] **Step 2:** Run `./scripts/verify-simplification.sh`. Expected: C26 "no arbitrary values" FAILS on the stock file (if the stock file happens to have none, note it and move on).
- [ ] **Step 3: Write the CSS block** in `app/globals.css`, unlayered, after the Dock block, headed by a comment saying why it is unlayered. Values from the preview:
  - `.btn-tactile`: `--fill: hsl(var(--foreground)); --ink: hsl(var(--background)); --edge: color-mix(in srgb, var(--fill), black 28%)`; `--bevel: inset 0 1px 1px #ffffff61, inset 0 5px 7px -5px #ffffff52, inset 0 -5px 7px -4px #0000003b`; `--shadow: 0 0 0 1px var(--edge), 0 1px 2px #00000026, 0 4px 6px -3px #00000038`; `position: relative; isolation: isolate; color: var(--ink); background: none; border: 0; border-radius: calc(var(--radius) + 3px); opacity: 1; transition: transform var(--duration-fast) var(--ease-out)`.
  - `.btn-tactile::before`: `content: ""; position: absolute; inset: 0; z-index: -1; border-radius: inherit; background: var(--fill); box-shadow: var(--bevel), var(--shadow); transition: background-color var(--duration-fast) var(--ease-out), box-shadow var(--duration-fast) var(--ease-out)`.
  - Hover, inside `@media (hover: hover) and (pointer: fine)`, on `.btn-tactile:not([aria-disabled="true"]):hover::before`: `background: color-mix(in srgb, var(--fill), var(--ink) 7%)`. And `a.btn-tactile:hover { opacity: 1 }` (beats the global `a:hover`).
  - Press, `.btn-tactile:not([aria-disabled="true"]):active`: `transform: translateY(1px)`; its `::before`: `box-shadow: inset 0 1px 2px #0000002e, 0 0 0 1px var(--edge), 0 1px 1px #0000001f`.
  - Focus, `.btn-tactile:focus-visible { outline: none }` and `::after`: `content: ""; position: absolute; inset: -4px; border-radius: calc(var(--radius) + 7px); box-shadow: 0 0 0 2px hsl(var(--ring))`.
  - Variants: `[data-variant="secondary"]` sets `--fill: hsl(var(--secondary)); --ink: hsl(var(--secondary-foreground))`; `[data-variant="outline"]` sets `--fill: hsl(var(--background)); --ink: hsl(var(--foreground)); --edge: hsl(var(--border-strong))`.
- [ ] **Step 4: Restyle `components/ui/button.tsx`.** Base: `inline-flex items-center justify-center gap-2 whitespace-nowrap text-sm font-medium select-none disabled:pointer-events-none disabled:opacity-50 aria-disabled:cursor-default [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4` plus the stock focus/aria-invalid classes only for the flat variants. Variants: `default`, `secondary`, `outline` are each just `"btn-tactile"`; `ghost`, `link`, `destructive` keep the stock flat classes (minus any arbitrary values, with `rounded-md` and `transition-colors duration-fast ease-out`). Sizes: `default: "h-9 px-4"`, `sm: "h-8 gap-1.5 px-3 [&_svg:not([class*='size-'])]:size-3.5"`, `lg: "h-10 px-5"`, `icon: "size-9"`; keep any other stock size keys with Tailwind-scale values (`icon-sm: "size-8"`, `icon-lg: "size-10"`, `xs: "h-7 gap-1 px-2.5"`). The component renders `data-slot="button"`, `data-variant={variant}`, `data-size={size}` (stock).
- [ ] **Step 5:** `./scripts/verify-simplification.sh`: all pass, C26 included. `npm run lint` (0 errors), `npx tsc --noEmit` clean.
- [ ] **Step 6: Commit.**

```bash
git add components/ui/button.tsx app/globals.css scripts/verify-simplification.sh
git commit -m "Button: the tactile look (fill, bevel, edge, 1px press)"
```

### Task 3: Move the CTAs onto Button

**Files:**
- Modify: `components/About.tsx` (hero: View selected work = `default`, Get in touch = `outline`)
- Modify: `components/Closing.tsx` (email = `default`)
- Modify: `components/CardNudge.tsx` (`outline`, `asChild` over next `Link`; keep `group`, the fan and the arrow slide; pass `className` through; `gap-2.5` stays)
- Modify: `app/swoopy/page.tsx` (`InstallButton` both branches = `default`, the span via `asChild` with `aria-disabled="true"`; See it in action = `outline`; Buy me a coffee = `outline`)
- Modify: `app/cv/page.tsx` (Download PDF = `default`, `sm`, `asChild`, keep `download`, `shrink-0 self-start sm:self-auto`)
- Modify: `components/common/CopyMarkdown.tsx` (Copy = `default`, `sm`, real `<Button>`; View raw = `outline`, `sm`, `asChild`; copy text unchanged)
- Modify: `app/books/[slug]/page.tsx` (drop `className="px-2.5 py-1 h-fit"` from `LinkCTA`)
- Modify: `scripts/verify-simplification.sh` (C27)
- Unchanged: `app/not-found.tsx` (already on Button; confirm it renders `default` + `outline`).

**Interfaces:**
- Consumes: `Button` from Task 2 (`variant`, `size`, `asChild`).

- [ ] **Step 1: Write the failing check.** Add under "Button":

```bash
CTA_FILES=(components/About.tsx components/Closing.tsx components/CardNudge.tsx app/swoopy/page.tsx app/cv/page.tsx components/common/CopyMarkdown.tsx app/not-found.tsx)
count C27 "CTAs use the Button"           0 grep -L "components/ui/button" "${CTA_FILES[@]}"
count C27 "no size overrides on LinkCTA"  0 grep -rEoh "<LinkCTA[^>]*h-fit" --include=*.tsx app components
```

- [ ] **Step 2:** Run the script. Expected: C27 "CTAs use the Button" FAILS with got 6 (every file but `not-found.tsx`), and the LinkCTA check FAILS with got 1.
- [ ] **Step 3:** Migrate each file above. Drop the hand-rolled colour, padding, radius, transition and `active:scale` classes; keep layout classes (`self-start`, `shrink-0`, `group`). Drop `h-4 w-4` on icons the Button now sizes; keep explicit `size-*` / `size={16}` where already set. Update any comment that describes the old classes (CardNudge's hover-fill paragraph, the About CTA comment if it names classes).
- [ ] **Step 4:** Run the script: all pass. `npm run lint`, `npx tsc --noEmit`, `npm test` all clean.
- [ ] **Step 5: Commit.**

```bash
git add components/About.tsx components/Closing.tsx components/CardNudge.tsx app/swoopy/page.tsx app/cv/page.tsx components/common/CopyMarkdown.tsx "app/books/[slug]/page.tsx" scripts/verify-simplification.sh
git commit -m "Move every CTA onto the tactile Button"
```

### Task 4: Docs, full gates, handoff

**Files:**
- Modify: `CLAUDE.md` (one convention bullet), `docs/design-system.md` (Button section), `docs/HANDOFF.md`

- [ ] **Step 1:** `CLAUDE.md`: add a bullet: every CTA is `components/ui/button.tsx` (links via `asChild`); the tactile paint is the unlayered `.btn-tactile` block in `app/globals.css` (why unlayered); never hand-roll a CTA class string; C26/C27 gate it; the non-goal controls listed in the spec stay as they are.
- [ ] **Step 2:** `docs/design-system.md`: replace or add the Button entry with variants, sizes (32/36/40px), and the `--fill` / `--ink` / `--edge` contract.
- [ ] **Step 3:** Full gates: `npm test`, `npm run lint`, `npx tsc --noEmit`, `npm run build`, `./scripts/verify-simplification.sh`, `./scripts/check-gta6-bundle.sh`, `./scripts/check-starter-pack-bundle.sh`. All exit 0.
- [ ] **Step 4:** Whole-branch review (`superpowers:requesting-code-review`) of `remove-candy-theme..HEAD`; fix what is small.
- [ ] **Step 5:** Update `docs/HANDOFF.md`; commit docs and handoff.

```bash
git add CLAUDE.md docs/design-system.md docs/HANDOFF.md docs/superpowers/plans/2026-12-07-tactile-cta-button.md
git commit -m "Docs: the tactile Button convention, plan and handoff"
```
