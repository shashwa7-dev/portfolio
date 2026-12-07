---
name: portfolio-design-system
description: Design system for this portfolio (warm paper/ink tokens, DM Sans + IBM Plex Mono type, Container/Section/Bento primitives, usage rules). Use when building or restyling UI in this repo.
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

- Headings: `font-sans` (DM Sans). There is NO serif face in this repo and `font-serif` fails `scripts/verify-simplification.sh` (C03). Display: `text-[clamp(2rem,5vw,2.75rem)] font-medium tracking-[-0.02em]`. Section h2: `text-2xl md:text-3xl`.
- Body: `font-sans` (DM Sans). Default size `text-base`, secondary text in `text-muted-foreground`.
- Labels / eyebrows / code: `font-mono` (IBM Plex Mono). Label component: `text-[11px] uppercase tracking-[0.16em] text-subtle`.
- No em-dashes in copy. Restructure sentences instead.

## Section pattern

Every homepage section follows this structure:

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
| `Section` | Any homepage content block: plain label + title |
| `Bento` | Grid of feature cards with hairline borders |
| `Label` | Eyebrow text above headings |
| `StatsTicker` (common) | The intro's slow stats line at column width |
| `MarginNote` (common) | Handwritten homepage aside, four at most |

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
- **Badge**: `rounded-full bg-accent/15 text-accent font-mono text-[11px] uppercase tracking-[0.12em]`
- **Inline link**: `underline decoration-accent/50 underline-offset-4 hover:decoration-accent`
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
