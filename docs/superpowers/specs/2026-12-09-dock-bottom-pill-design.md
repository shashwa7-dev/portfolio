# Site nav: a floating pill at the bottom, over a soft progressive blur

Date: 2026-12-09. Branch: `home-cleanup`. A project-sized change (the dock is `components/Navbar.tsx`, ~270 lines, and the "Dock" block in `app/globals.css`, ~400 lines from about line 705).

## Why

Shashwat wants the notch-shaped dock gone: "just a circular sort of pill". The notch (a dark tab with slanted SVG sides growing out of the bottom edge below 1280px and out of the left edge from 1280px) is the heaviest shape left on a site that has been trimmed everywhere else.

## Approaches

Shown in the visual companion on 2026-12-09 (git-ignored `.superpowers/brainstorm/`, files `site-nav.html`, `site-nav-blur.html`):

- **A. Pill on the left:** floating 16px off the left edge from 1280px, at the bottom below. Claude's pick.
- **B. Pill at the bottom on every screen. Picked by Shashwat**, "with blur progressive around it".
- Blur strength: **soft (picked)**, a ~96px band up to 8px blur; deep, a ~160px band up to 16px; none.

## Goals

1. One nav shape and one place at every width: a dark, fully rounded pill, centred, floating above the bottom edge.
2. Content scrolling under it softens progressively toward the bottom edge (soft blur), so the pill reads as floating over the page, not pasted on it.
3. Everything the dock does today keeps working: page links with the active state, theme toggle, the hover reveal of X / GitHub / Email on hover-capable devices, the chevron drawer on touch and narrow screens, the chapter bar on pages with chapters, tooltips, keyboard focus, the no-JavaScript fallback, `[data-bare]` hiding it.

## Non-goals

- No new links, no change to the drawer's contents or the chapter bar's behaviour beyond its shape and placement.
- No change to the GTA mode's own "dock-shaped controls notch" in Vice Hunt (`components/gta6/game/`), which is the game's styling, not the site nav.

## Anti-goals

- A blur that drops frames while scrolling, on phones above all. If a device cannot afford it, it gets the plain fade, never a janky blur.
- Content that ends up permanently hidden behind the pill (the last line of a page, a footer link).

## Design

**The pill.** Same dark colours as today (`--dock-inner` body, `--dock-edge` hairline, `--dock-outer` ring, the existing text tokens), `border-radius: 9999px`, a 1px edge plus an outer ring and a soft drop shadow (as mocked: `0 0 0 1px var(--dock-edge), 0 0 0 4px var(--dock-outer), 0 10px 24px -6px rgb(0 0 0 / .35)`), centred horizontally, `bottom: calc(20px + env(safe-area-inset-bottom))` from `md` up and `16px + inset` below. **Shorter and compact (Shashwat, after the mockups):** buttons 28px (were 32), round (`border-radius: 9999px`, so the active page's fill is a circle inside the pill), icons 16px, bar `padding: 4px` and `gap: 2px` (were 5px and 4px), the separator 14px long, the outer ring 3px (mocked 4px). The pill is then 36px tall plus its ring. On coarse pointers (`(pointer: coarse)`) buttons stay 32px so taps keep a comfortable target (WCAG 2.2's 24px minimum is met either way). The notch's SVG side layers (`.dock-layer*`, outer and inner strips) are deleted. Forced-colors: keep a `1px solid transparent` border under the shadow ring so the shape still draws.

**Every width.** The `@media (min-width: 1280px)` rules that move the dock to the left edge and turn it vertical are deleted; tooltips open on `top` at every width (`tipSide`).

**Hover reveal.** On hover-capable pointers (`(hover: hover) and (pointer: fine)`) and on `:focus-within`, the pill widens symmetrically to show X, GitHub and Email between the pages and the theme toggle, reusing today's `.dock-more` reveal (stagger and blur-in tokens), now horizontal at every width.

**Touch and narrow.** Where today's chevron drawer applies (`(max-width: 767px), (hover: none)`), it still does, rising from the pill.

**Chapter bar.** Where the dock morphs into the chapter bar today (pages with chapters, keyed on `body:has(.chapter-dock):not(:has(.no-script))`, below 1280px), it still does, inside the pill shape. From 1280px those pages keep whatever chapter UI they have today; only the nav's position changes.

**Soft progressive blur.** A fixed, `pointer-events: none` band behind the pill and above the content, full width, `height: 96px` (88px below `md`), stacked layers of `backdrop-filter: blur()` each masked to a slice of the band, the strongest (8px) at the bottom edge, plus a gradient to `hsl(var(--background) / .6)` at the very bottom. Mocked with six layers (blur 0.25, 0.5, 1, 2, 4, 8px; masks stepping by 12.5%). Rendered by the Navbar so it shares its visibility rules (`[data-bare]` hides both).

- Phones and touch (`(max-width: 767px), (hover: none)`): three layers, not six.
- `@media (prefers-reduced-transparency: reduce)` and browsers without `backdrop-filter` (`@supports not`): the gradient fade only.
- New tokens beside the dock's colours: `--dock-blur-h`, `--dock-blur-max`.

**Clearance.** Every route must be able to scroll its last content clear of the pill. Today the left dock needed no bottom clearance from 1280px; now the bottom padding (or a spacer the Navbar provides) must cover pill height + offset + a margin at every width. Check the homepage closing section and footer, a blog post's end, `/cv`, `/coffee`, the org and book pages.

**Docs.** CLAUDE.md's Navbar paragraph is rewritten to describe the pill (and drops "on the left edge from 1280px"); `docs/design-system.md` likewise if it describes the dock.

## Constraints

- The Dock CSS stays outside `@layer` (see its header comment), and show/hide inside it uses the block's own media queries, not Tailwind's `md:hidden`.
- Motion tokens only (`lib/motionVariants.ts` mirrored in `globals.css`); the dock-morph tokens stay.
- `scripts/verify-simplification.sh`, `npm run build`, `npm test`, `npm run lint`, both bundle checks.
- No browser verification by Claude (Shashwat checks visually); `npm run dev` on port 3001.

## Left to the builder

- Exact layer count and mask stops on desktop if six measurably drops frames (check with a Performance trace only if Shashwat asks); the soft look is the target.
- How the clearance is applied (page padding vs. a spacer), as long as no route hides content.
- Whether the chapter bar needs any extra width rule once it lives in a pill.

## Builder check (2026-12-09): nothing important left; notes

- The `.dock-edge` slanted fills on the first and last buttons go with the notch; buttons are plain circles.
- From 1280px a page's chapters are `StickyScrollSpyTOC` (fixed, right edge, mid-height): no collision with a bottom pill, left alone.
- Vice Hunt's `ControlsNotch.tsx` keeps its own notch shapes and uses no `.dock-layer` class. `GameMode.tsx`'s `PAGE_CSS` hides `.dock-wrap` during play, so the blur band lives inside `.dock-wrap` (which also puts it inside the dock's colour-token scope).
- The chat bubble, LaunchNudge and the NoScript notice already clear a 54px notch at `4.5rem` on phones and still clear the pill; the band sits below them (z-index under 40), so they stay sharp.
- `Footer.tsx`'s `pb-16 xl:pb-0` (and its comment about the left dock) changes: clearance is needed at every width now.

