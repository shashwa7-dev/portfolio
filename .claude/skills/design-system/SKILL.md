---
name: portfolio-design-system
description: Design system for this portfolio (warm paper/ink tokens, DM Sans + DM Mono + Instrument Serif type, Container/Section/Bento primitives, usage rules). Use when building or restyling UI in this repo.
---

Full reference: `docs/design-system.md`. This skill gives you the fast rules.

## Color -- always use semantic tokens

- Background surfaces: `bg-background` > `bg-card` > `bg-elevated` > `bg-muted` (lightest to most elevated)
- Text: `text-foreground` (primary) / `text-muted-foreground` (secondary) / `text-subtle` (tertiary)
- Brand / accent: `text-accent` for inline highlights. CTAs are `<Button>` (see Component patterns), never hand-rolled `bg-accent`
- Borders: `border-border` (default hairline); `border-border-strong` (emphasis, button outlines)
- Never use raw hex. Dark mode is the default (`dark` class on `<html>`).
- Two themes only, light and dark (`lib/theme.ts`). Do not add a third.

## Typography

- Pick a role, never a size: `type-page` (34px), `type-section` (24px, the only use of Instrument Serif), `type-number` (34), `type-lead` (18), `type-item` (16, medium), `type-body` (15), `type-small` (14), `type-meta` (12, DM Mono). Table in `docs/design-system.md`, "The type hierarchy". Every heading needs one (`lib/typeRoles.test.ts`), and `font-serif` in a component fails `scripts/verify-simplification.sh` (C03).
- Body: `font-sans` (DM Sans). Default size `text-base`, secondary text in `text-muted-foreground`.
- Labels / eyebrows: `font-mono` (DM Mono). Label component: `font-mono text-xs uppercase tracking-label text-subtle`. Never `text-[Npx]` or `tracking-[Nem]` (verify checks C01, C02): use the scale (`text-2xs` to `text-4xl`, `tracking-label` / `tracking-tight` / `tracking-tighter`).
- No em-dashes in copy. Restructure sentences instead.

## Homepage pattern

The homepage (and the site footer) sit on the grid from `docs/superpowers/specs/2026-12-10-homepage-grid-design.md`, not on `Section`:

```tsx
<HomeSection id="writing" title="Writing" count="3 latest" href="/blogs" linkLabel="All writing">
  <ul>
    <RowLink href="/blogs/post" title="Post title" meta="Dec 2026" description="One line." />
  </ul>
</HomeSection>
```

- `components/home/HomeSection.tsx`: a label cell (0 to L1: glyph, mono section number, leader, a mono count from the data, the Instrument Serif title at its foot) and a content cell (L1 to the edge), a `--line` hairline on top. With `href` the whole label cell is the link. Use it for every homepage section.
- `components/home/RowLink.tsx`: one row of a section list (optional media, a sans `text-row` title, mono `text-meta` dates, one line of `text-body`). Rows, not cards.
- Text links on the homepage and in the footer use `.home-link` on the anchor and `.home-link-label` on the words (app/globals.css): the underline shows on hover and keyboard focus, and never draws in.
- Tokens: `text-meta` / `text-ui` / `text-body` / `text-row` / `text-title` / `text-numeral` (`--fs-*`, scaled with the screen below 1024px, fixed above), spacing `--s-1` to `--s-6` (8 to 64 on desktop, written as `gap-(--s-2)` and the like), the gutter `--pad` (`min(1.25vw, 20px)`), hairlines `--line` / `--line-soft`, the accent `--signal` (`text-signal`), `--cell-hover`. Doto (`font-dot`) only for section titles and stat numerals; IBM Plex Mono only for metadata, never a sentence.
- Lines are the cells' own 1px right and bottom borders in `--line`, on the fractions in `lib/homepage/grid.ts` (the first screen's spine is L1, then three equal columns; it is exactly `--hero-h` tall and never grows). Never a band.
- The sheet: the site is capped at 1600px (`--sheet-max`, `.sheet` in `app/layout.tsx`, one around the page and one around the footer); above it the paper continues with a `--line` hairline each side, and the dock sits outside both.
- The strip at the foot of the first screen is a black LED panel (`--strip-bg`, `--strip-fg`, `--strip-dim`, `--strip-led-off`, `--strip-lit`), whole-strip pause button, no icon. The stats' dot clips use `--duration-clip-dot`, `--duration-clip-pulse`, `--clip-lead` and `--clip-gap`; the timeline's year glyphs use `--dot-year` and `--dot-year-strong`. Tokens and values are in `docs/design-system.md`.

## Section pattern (other routes)

Routes that still group content in blocks (`/shelf`, `/swoopy`) use `Section`:

```tsx
<Section label="Work" title="Section title">
  {/* content */}
</Section>
```

- A small muted label, an h2 title, then content, at `py-14 md:py-20`. Whitespace is the only separator: no band, no rule, no numbering (`number` / `of` no longer exist).
- There is no `Divider` component, and importing one fails the gate (C13).
- Secondary routes have no header row: their `<main>` carries `pt-8 md:pt-12 pb-8 md:pb-12` and opens with the page's own heading.

## Layout primitives (all in `components/layout/`)

| Primitive | When to use |
|---|---|
| `Container width="reading"` | Prose / single-column content (760px max) |
| `Container width="wide"` | Full layouts, hero sections (1080px max) |
| `Section` | A content block on a route other than the homepage: plain label + title |
| `Bento` | Grid of feature cards with hairline borders |
| `Label` | Eyebrow text above headings |
| `MarginNote` (common) | Handwritten homepage aside, five at most |

## Bento pattern

```tsx
<Bento className="grid-cols-1 md:grid-cols-3">
  <div className="bg-card p-6">Cell</div>
  <div className="bg-card p-6">Cell</div>
</Bento>
```

Each cell needs `bg-card` so the 1px `bg-border` gap is visible as a hairline separator.

## Component patterns

- **Every CTA**: `<Button>` from `components/ui/button.tsx` (links via `asChild`): `default` (solid), `outline`, `secondary`; sizes `sm` 32px, `default` 36px. The tactile paint lives in the unlayered `.btn-tactile` block in `app/globals.css`. Never hand-roll a CTA class string.
- **Card**: `rounded-2xl border border-border bg-card p-6`
- **Badge**: `rounded-full bg-accent/15 text-accent font-mono text-xs uppercase tracking-label`
- **Inline link**: `underline decoration-border-strong underline-offset-4` (on the homepage and in the footer, `.home-link` / `.home-link-label`)
- **StackIcon**: `<StackIcon name="react" />` -- use for brand/tech icons; `@phosphor-icons/react/ssr` for UI icons

## Motion rules

- Easing: `--ease-out` = `cubic-bezier(0.23, 1, 0.32, 1)` for entrances.
- Duration: 200ms hover micro / 300-400ms reveal / ~60ms stagger per item.
- Hover lift: `whileHover={{ y: -2 }}` on cards.
- Always respect `prefers-reduced-motion` (handled globally in `globals.css`).

## Icons

- UI icons: `@phosphor-icons/react/ssr` (outlined). Weight, not stroke width: Phosphor has no `strokeWidth` prop, it has `weight`.
- Brand logos: `simple-icons` via `StackIcon` component. Do not import `simple-icons` directly.

## Copy rules

- No em-dashes. Use commas, colons, or restructure.
- Section eyebrow labels are ALL CAPS via CSS -- write lowercase in JSX.
- Keep explanations short and direct.
