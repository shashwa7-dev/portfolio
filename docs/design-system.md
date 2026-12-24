# Design System Reference

A standalone reference for the Paper design system powering [shashwa7.in](https://www.shashwa7.in/).

---

## Color Tokens

All colors are CSS custom properties (defined in `app/globals.css`, HSL triples consumed via `hsl(var(--token))`) mapped to Tailwind utility classes via `tailwind.config.ts`. The `:root` block holds Paper light values; the `.dark` class swaps in Paper dark. Values below are read directly from `app/globals.css`; treat that file as the source of truth if it and this table ever disagree.

### Semantic tokens

| Token | Tailwind class | Light (HSL) | Dark (HSL) | Use for |
|---|---|---|---|---|
| `--background` | `bg-background` / `text-background` | `40 33% 98.5%` | `30 7% 5%` | Page background |
| `--foreground` | `text-foreground` / `bg-foreground` | `35 9% 11%` | `35 6% 94%` | Primary text, headings |
| `--card` | `bg-card` / `text-card-foreground` | `0 0% 100%` | `30 7% 8.5%` | Card / panel surfaces |
| `--elevated` | `bg-elevated` | `38 20% 95.5%` | `30 7% 12%` | Elevated overlays, popovers |
| `--muted` | `bg-muted` | `38 20% 95.5%` | `30 6% 15%` | Low-emphasis backgrounds |
| `--muted-foreground` | `text-muted-foreground` | `35 7% 39%` | `35 6% 63%` | Secondary / helper text |
| `--subtle` | `text-subtle` | `35 6% 44%` | `30 5% 50%` | Tertiary text, placeholders (raised to pass WCAG AA contrast) |
| `--border` | `border-border` / `bg-border` | `36 16% 89.5%` | `30 6% 16%` | Default hairline borders |
| `--border-strong` | `border-border-strong` / `bg-border-strong` | `36 14% 81%` | `30 6% 24%` | Emphasized borders |
| `--accent` | `bg-accent` / `text-accent` | `35 9% 11%` | `35 8% 94%` | CTAs, highlights, links (no separate accent hue: matches foreground) |
| `--accent-hover` | `bg-accent-hover` / `text-accent-hover` | `35 9% 22%` | `35 8% 84%` | Accent on hover |
| `--accent-foreground` | `text-accent-foreground` | `40 33% 99%` | `30 7% 6%` | Text on accent backgrounds |
| `--secondary` | `bg-secondary` / `text-secondary-foreground` | `38 20% 95.5%` | `30 6% 15%` | Chip backgrounds, secondary buttons |
| `--ring` | `ring-ring` | `35 9% 30%` | `35 6% 70%` | Focus rings |
| `--destructive` | `bg-destructive` / `text-destructive` | `0 65% 48%` | `0 60% 55%` | Error, danger states |

The palette is a warm, near-neutral ramp (low saturation, warm hue around 30-40 degrees). `--accent` sits at (or very near) `--foreground`, so emphasis comes from weight and contrast, not color: every Button stays near-black ink.

### Homepage grid tokens

Full colours, not HSL triplets, so they are read as `var(--token)` (Tailwind: `text-signal`, `border-line`, `border-line-soft`).

| Token | Tailwind class | Light | Dark | Use for |
|---|---|---|---|---|
| `--signal` | `text-signal` / `bg-signal` | `#087068` | `#22c7ad` | Spearmint, the one accent hue: "Open to work", the full stop in "offcod8.", the stats' evidence, side projects in the timeline's key, margin notes. Homepage and footer only (the badge holds the light value as a literal, since it is paper in both themes) |
| `--line` | `border-line` | `hsl(35 10% 87%)` | `hsl(30 6% 18%)` | The grid's hairlines: each cell's own 1px border, so no line runs through text |
| `--line-soft` | `border-line-soft` | `hsl(35 10% 92%)` | `hsl(30 6% 13%)` | Quieter rules inside a section: between rows (`RowLink`, the questions) and between Say hi's grouped link rows on phones |

The same block holds the timeline's dot colours (`--dot-off`, `--dot-span`, and the year glyphs' `--dot-year` and the hovered `--dot-year-strong`: light `hsl(35 10% 68%)` and `hsl(35 9% 56%)`, dark `hsl(30 6% 30%)` and `hsl(30 6% 40%)`), `--cell-hover`, `--sheet-max` (the 1600px cap, below) and the strip's colours: `--strip-bg` (the panel), `--strip-fg` (words), `--strip-dim` (the star separators), `--strip-led-off` (the unlit dot grid, a static 7px pitch) and `--strip-lit` (`#22c7ad` in both themes, the lit phrases). The strip is a black LED panel in both themes, with a blur fade at each end (`--strip-fade`, `--s-6` on desktop and `--s-4` on phones); it ends on the sheet's edges and has no play or pause icon, the whole strip being the button. There is no amber on the homepage or the footer (verify check C34); `--signal` replaced it, margin notes included. `--accent` is not touched by it.

### Rules

- Always use semantic tokens, never raw hex or HSL literals in components.
- Keep images, thumbnails, artwork and logos in their original colours in both themes, including before hover.
- The theme is the `data-theme` attribute on `<html>` (`light` or `dark`), applied on load by the inline script from `lib/theme.ts` and changed by the `useTheme` hook in `app/hooks/useTheme.tsx`; `.dark` is toggled alongside it for dark. The `:root` block is Paper light; `.dark` is Paper dark.
- For opacity variants use Tailwind's slash notation: `bg-accent/15`, `decoration-accent/50`.

---

## Typography

### Font families

| Family | CSS var | Tailwind class | Use |
|---|---|---|---|
| DM Sans | `--font-sans` | `font-sans` | Words and big numbers: page titles, item titles, body, links, navigation |
| Instrument Serif | `--font-serif` | `font-serif`, only through `type-section` | Section titles and nothing else. Verify check C03 |
| DM Mono | `--font-mono` | `font-mono` | Labels, dates, counts, the clock, timeline captions, key caps, a post's code heads. The souvenir card alone keeps IBM Plex Mono (`cardMono`, `--font-card-mono`, loaded by `loadCardFonts` before it draws), and so does the CV's PDF |
| Fira Code | `--font-code` | (none; `.post-prose` code only) | The code in a blog post, blocks and inline (`lib/blog/codeFont.ts`, loaded only where posts render) |

Fonts are loaded via Next.js font optimization (`next/font/google`) in `app/layout.tsx`. `font-display: swap` is implicit. Apart from those, headings use `font-sans` like everything else, distinguished by weight and size, not typeface.

### The type hierarchy

Eight roles, one size each, across the site (spec `docs/superpowers/specs/2026-12-22-type-hierarchy-design.md`). Each is one utility in `app/globals.css` carrying font, size, weight, line height and tracking: pick a role, never a size. Colour is separate, and a role is never resized or reweighted to look quieter. `lib/typeRoles.test.ts` fails on a heading without one.

| Role | Utility | Use | Font, weight | Desktop, phone (below 640px) |
|---|---|---|---|---|
| Page title | `type-page` | The page's one title | DM Sans 400 | 34, 28 |
| Section title | `type-section` | A section, a product, a post's h2 | Instrument Serif 400 | 24, 21 |
| Big number | `type-number` | The homepage stats, a project's results | DM Sans 500 | 34, 27 |
| Subtitle | `type-lead`, `text-lg` | The line under a title | DM Sans 400 | 18, 16 |
| Item title | `type-item` | A row, a book, a name, a post's h3 | DM Sans 500 | 16 |
| Body | `type-body`, `text-base`, `text-reading` | Sentences | DM Sans 400 | 15 |
| Small text | `type-small`, `text-sm` | Links, nav, captions, grey labels over lists, unit words | DM Sans 400 | 14 |
| Details | `type-meta`, `font-mono text-xs` | Dates, counts, years, the clock | DM Mono 400, tabular | 12 |

Outside it on purpose: the wordmark, the project cards' names (`ProjectCard.module.css`), Vice Hunt, the souvenir card, the CV's PDF, code, and text drawn inside figures. Text inputs are 16px on phones (`text-lg sm:text-sm`), so iOS does not zoom.

### Reading typography and spacing

Use the tokens in `tailwind.config.ts` for page content. The homepage reads these same values through the theme references in `app/globals.css`. The previous grid scale below remains for the development variants and specialized hero elements.

| Context | Tailwind | Size |
|---|---|---|
| Reading column and footer | `max-w-reading px-gutter` | 704px including 18–32px gutters |
| Page edges | `py-page` | 34–70px |
| Between homepage sections | `pt-section` or `space-y-section` | 64–100px |
| Below homepage headings | `mb-heading` | 22–28px |
| Article body | `text-reading` | 15px with 24px line height |
| Between article sections | `mt-article` or `space-y-article` | 40px |
| Heading to body | `mt-after-heading` or `space-y-after-heading` | 12px |
| Between paragraphs | `mt-paragraph` or `space-y-paragraph` | 14px |
| Between entries | `space-y-entry` | 18–24px |
| Title to subtitle | `mt-caption` | 2px |
| Metadata | `font-mono text-xs` | 12px |

### Previous homepage grid

The homepage and the footer use three faces and nothing else, each with one job:

- **Instrument Serif** only for the section titles (`type-section`).
- **DM Sans** for words: desktop 14 / 16 / 18 (`text-ui`, `text-body`, `text-row`).
- **DM Mono** for metadata (dates, counts, the clock, handles) at desktop 12 (`text-meta`), never a sentence.

Exceptions: the wordmark (DM Sans 600, tracking -0.045em) and "/ creatives" (DM Sans italic, 300 only where it renders at 28px or more, else 400). The tag is 0.21 of the wordmark, 0.28 on phones (`Reading.module.css`).

Their sizes are the six homepage keys in `tailwind.config.ts`, each reading a `--fs-*` variable in `app/globals.css`:

| Tailwind class | Variable | Desktop (from 1024px) | Phones (320 to 1023px) |
|---|---|---|---|
| `text-meta` | `--fs-meta` | 12px | `clamp(9.5px, 2.821vw, 12.1px)` |
| `text-ui` | `--fs-ui` | 14px | `clamp(11.5px, 3.333vw, 14.3px)` |
| `text-body` | `--fs-body` | 16px | `clamp(13px, 3.846vw, 16.5px)` |
| `text-row` | `--fs-row` | 18px | `clamp(15px, 4.359vw, 18.7px)` |
| `text-title` | `--fs-title` | `clamp(2.5rem, 1rem + 3.1vw, 4rem)` | `clamp(30px, 9.744vw, 41.8px)` |
| `text-numeral` | `--fs-numeral` | 52px | `clamp(32.8px, 10.256vw, 44px)` |

All heading elements (`h1`-`h6`) default to the sans stack via the global base styles in `globals.css` (`font-weight: 600`, `line-height: 1.45`, normal tracking).

### Type scale

Sizes and tracking come from `tailwind.config.ts` (`fontSize`, `letterSpacing`). Arbitrary `text-[Npx]` and `tracking-[Nem]` are forbidden: use the scale.

| Tailwind class | Size | Line height | Typical use |
|---|---|---|---|
| `text-2xs` | 10px | 1.4 | Mono labels |
| `text-xs` | 12px | 1.45 | Eyebrows, fine print |
| `text-sm` | 14px | 1.45 | Small text: links, captions, helper text |
| `text-base` | 15px | 1.6 | Body copy (default) |
| `text-lg` | 18px, 16px on phones | 1.5 | Subtitles |
| `text-xl` | 20px | 1.4 | Sub-section headers (H3) |
| `text-2xl` | 24px | 1.25 | Section titles (H2) |
| `text-3xl` | 30px | 1.15 | Large headings |
| `text-4xl` | 36px | 1.08 | Display / H1 |

| Tracking class | Value | Typical use |
|---|---|---|
| `tracking-label` | `0.1em` | Uppercase eyebrow labels |
| `tracking-normal` | `0` | Default |
| `tracking-tight` | `-0.02em` | Headings |
| `tracking-tighter` | `-0.03em` | Display / large headings |

### Work pages

Every page under `/work` and the side projects that share `components/project/CaseStudy.tsx` use the same roles: `type-page` for the title, `type-section` for a product or a real section, `type-small text-subtle` for the label over a list inside one, `type-item` for an item's name. No rules, no boxes, no bold headings. `lib/workType.test.ts` holds it.

### Global typography settings

- `text-base` on `body`
- `-webkit-font-smoothing: antialiased`
- `text-rendering: optimizeLegibility`
- Headings (`h1`-`h6`): `font-weight: 600`, `line-height: 1.45`, normal tracking

---

## Spacing and Layout

### Base grid

Use Tailwind’s default 4px scale for layout and the reading tokens above for long-form text.

### Previous homepage grid spacing scale

The homepage and the footer space on one scale, 8, 16, 24, 32, 48 and 64px, as `--s-1` to `--s-6` in `app/globals.css` (Tailwind: `gap-(--s-2)`, `p-(--s-3)` and so on). From 1024px they are those fixed values. Below 1024px they scale with the screen by k = clamp(0.82, width / 390, 1.1), through `--kpx` (k as a length, `clamp(0.82px, 0.25641vw, 1.1px)`): `--s-1` is `calc(8 * var(--kpx))`, and so on. The phone-only sizes derive from `--kpx` too (`--m`, the 20k margin; `--phone-side`, `--phone-pitch`, `--phone-strip`, `--phone-arrow`, `--phone-link-row`, `--phone-tight`), with `--phone-max` (473px) as the phone column's cap. No component repeats the k clamp. The desktop grid is padded by `--pad` (`min(1.25vw, 20px)`), declared once for the first screen, the sections and the footer. The reading measure is `--measure`; never write `760px`.

### The sheet

The page and footer share a centered 1600px maximum width (`--sheet-max`). The background continues without side borders on wider displays.

### Section vertical rhythm

The shared `Section` applies `pt-section` once between sections.

### Common gap values

| Class | Value | Common use |
|---|---|---|
| `gap-2` | 8px | Tight inline gaps (icon + label) |
| `gap-3` | 12px | Chip rows, button groups |
| `gap-4` | 16px | Standard grid gaps |
| `gap-6` | 24px | Card grids, form fields |
| `gap-8` | 32px | Section-level spacing |
| `gap-12` | 48px | Large section dividers |

### Border radius

Five steps. Nothing else, and no arbitrary values.

| Class | Value | Use |
|---|---|---|
| `rounded-full` | 9999px | **Circles only**: status dots, circular avatars, and the capsule ends of thin progress bars |
| `rounded-2xl` | 16px | Outermost surfaces: modals, the chat window, the command palette, bento cells |
| `rounded-lg` | `0.75rem` = 12px (CSS `--radius`) | The default box: cards, panels, thumbnails, inputs |
| `rounded-md` | `calc(0.75rem - 2px)` = 10px | Elements roughly 24–40px tall |
| `rounded-sm` | `calc(0.75rem - 4px)` = 8px | Text tags and badges, roughly 20px tall |

Nesting goes larger outside, smaller inside: a `rounded-2xl` container holds
`rounded-lg` children, which hold `rounded-md` or `rounded-sm` ones.

**Nothing rectangular is a capsule.** If it has straight edges, it takes a step
from the box scale; `rounded-full` is for shapes that are actually round.

- **CTAs are the tactile Button** (`components/ui/button.tsx`), whose corner is
  `calc(var(--radius) - 3px)` (9px, between `rounded-md` and `rounded-sm`), set
  in its CSS block. Other controls (the
  project filter chips, the video play button) use `rounded-md`. An earlier
  version of this document prescribed `rounded-full` here, which is why they
  drifted into pills twice.
- **Text badges use `rounded-sm`** (`StackIcon` labels,
  `ActiveBadge`, post tags, project `Recent`/`Live` flags).
- **Card-shaped clickable surfaces keep `rounded-lg`**, like any other card: the
  launch nudge, the chat's full-width prompt rows. The test is whether it reads
  as a surface or as a control.

`rounded-sm` exists because of arithmetic, not taste. A tag is about 20px tall, so
a 10px `rounded-md` corner is half its height and renders as a capsule, meaning
`rounded-md` and `rounded-full` are the same shape at that size. 8px leaves about
4px of straight edge, which is what makes it read as a rounded rectangle.

**Retired, do not reintroduce:**

- **`rounded-xl`.** It is Tailwind's default 12px, which is *the same value* as the
  tokenised `rounded-lg`. Having both meant 38 call sites split across two names
  for one result, and only half of them would have moved if `--radius` ever
  changed. An earlier version of this table listed them as separate steps, which
  is how the drift got sanctioned in the first place.
- **Bare `rounded`.** Tailwind's 4px default, off the token scale entirely.
- **`rounded-sm`** and any `rounded-[Npx]`. Four `rounded-[9px]` call sites existed,
  sitting one pixel off `rounded-md` for no reason.

---

## Layout Primitives

All primitives live in `components/layout/` and are server-safe (no hooks).

### Container

```tsx
import Container from "@/components/layout/Container";

<Container width="reading">  {/* max-w-reading, 704px, centered */}
<Container width="wide">     {/* max-w-[1080px], centered */}
```

The reading width is the token, never the literal: write `--measure`, never
`760px`.

Props: `as` (HTML tag, default `div`), `width` (`"reading"` | `"wide"`, default `"reading"`), `className`, `id`, `children`.

Both variants use `mx-auto w-full px-6`.

### Section

```tsx
import Section from "@/components/layout/Section";

<Section label="Shelf" title="What I'm reading" action={<Link href="/shelf">All books</Link>}>
  {/* content */}
</Section>
```

- A small muted `label` above an h2 `title` (`text-xl md:text-2xl`), then the
  content, in a reading `Container` at `py-14 md:py-20`.
- No band, no rule, no numbering: whitespace is the only separator between
  homepage sections. `number` / `of` and `HOMEPAGE_SECTION_TOTAL` are gone.
- `action` sits on the right of the label row.
- `width` is passed to the inner `Container`.

### Secondary routes

- No header row: `Band`, `BandLabel` and `PageBand` are deleted. A route opens
  directly with its own heading.
- Content routes use `py-page` on the main element or reading container.

### MarginNote

- `MarginNote` (`components/common/`): a short handwritten note in Caveat, in
  spearmint (`text-signal`), beside a homepage row, from `lib/marginNotes.ts`.
  Five at most. In the right margin from a 55rem content cell (a container
  query), inline below the row otherwise.

### Bento

```tsx
import Bento from "@/components/layout/Bento";

<Bento className="grid-cols-1 md:grid-cols-3">
  <div className="bg-card p-6">Cell A</div>
  <div className="bg-card p-6">Cell B</div>
  <div className="bg-card p-6">Cell C</div>
</Bento>
```

- Wraps a grid with `overflow-hidden rounded-2xl border border-border`.
- Inner div uses `grid gap-px bg-border` -- the `gap-px` on the `bg-border` parent creates 1px hairline separators between cells.
- Each cell should have `bg-card` (or `bg-background`) so the border background peeks through as the hairline.

There is no standalone divider primitive. Sections are separated by vertical
rhythm alone (`py-10 md:py-14` on `Section`), not by a rule element. If a
section boundary ever reads as too weak, the documented fallback is
`border-t border-border` on the `Section` primitive itself, not a new
standalone separator component.

### Label

```tsx
import Label from "@/components/layout/Label";

<Label>Section eyebrow</Label>
<Label className="mb-3 block">With extra class</Label>
```

Renders a `<span>` with `font-mono text-xs uppercase tracking-label text-subtle`.

---

## Component Patterns

### Button (every CTA)

One component, `components/ui/button.tsx` (shadcn new-york-v4, Radix). Links go
through `asChild`. Never hand-roll a CTA class string.

```tsx
<Button asChild>
  <a href="/#experience">View selected work <ArrowRight /></a>
</Button>
<Button asChild variant="outline" size="sm">
  <a href={href}><FileText aria-hidden /> View raw</a>
</Button>
```

- **Variants.** `default` is the solid surface (fill = foreground, ink =
  background). `secondary` and `outline` paint the same soft surface (fill =
  secondary, ink = foreground); icon sizes on it get a muted glyph that comes
  to full ink on hover. `ghost`, `link`, `destructive` are flat and unused as CTAs.
- **Sizes.** `sm` 32px, `default` 36px, `lg` 40px, `icon` 36px square. All `text-sm`.
- **The paint** is the unlayered "Tactile button" block in `app/globals.css`,
  the "surface" recipe (spec `2026-12-07-surface-cta-paint-design.md`): one
  input, `--surface-fill`, mixed in oklch into `--surface-top` / `-bottom` (a
  gradient face on a `::before` layer), `-highlight` (1px top line), `-lip`
  (1px bottom line), `-ring` (the translucent edge) and `-shadow-sm` / `-lg`
  (tinted from the page colours), with separate dark mixes. Hover dims the
  face slightly (`brightness(0.985)`); press moves down 1px and closes the
  shadows in; focus draws a ring 4px outside. Unlayered because the
  global `a { transition }` / `a:hover { opacity }` rules would beat a layered
  one on every link button.
- `aria-disabled="true"` turns off hover and press (the Swoopy "Coming soon" span).
- **Stack pills** (`StackIcon` with a label) are one size, 28px (`h-7 px-2.5`,
  `text-xs`, 12px mark), laid out `gap-2`. They carry `chip-tactile`: the
  same surface on the card colour, painted on the pill (no large shadow, no
  press); the ring replaces the border. Every pill is the same neutral
  style; the Currently stack groups them under text labels.

### Inline link (prose style)

```tsx
<a className="text-foreground underline decoration-accent/50 underline-offset-4 transition-all hover:decoration-accent">
  Link text
</a>
```

### Badge / pill

```tsx
<span className="rounded-full bg-accent/15 px-3 py-1 font-mono text-xs uppercase tracking-label text-accent">
  Badge
</span>
```

### StackIcon chip

```tsx
import StackIcon from "@/components/common/StackIcon";

<StackIcon name="react" />                    // icon + label chip
<StackIcon name="typescript" showLabel={false} />  // icon only
<StackIcon name="figma" showLabel={false} showTooltip />  // icon + tooltip
```

Supported names: `html`, `css`, `typescript`, `react`, `next`, `tailwind`, `motion`, `gsap`, `node`, `graphql`, `postgres`, `mongodb`, `firebase`, `docker`, `figma`, `vercel`, `git`, `github`, `supabase`, `shadcn`, `bun`, and more -- see `StackName` type in `components/common/StackIcon.tsx`.

Icons use `simple-icons` for brand and technology marks. UI icons use
`@phosphor-icons/react`, imported from its `/ssr` entry.

### Card surface

```tsx
<div className="rounded-2xl border border-border bg-card p-6">
  content
</div>
```

### Elevated card

```tsx
<div className="rounded-2xl border border-border bg-card p-6 card-elevated">
  content
</div>
```

(`card-elevated` is a utility class defined in `globals.css` that adds a subtle drop shadow.)

---

## Icons

- **UI icons**: `@phosphor-icons/react/ssr` (outlined, `regular` weight by
  default; pass `weight="bold"` where lucide used `strokeWidth`).
- **Brand / tech logos**: `simple-icons` accessed via the `StackIcon` component abstraction.
- Do not use emoji as icons in components.

---

## Motion Guidelines

All animation is powered by **Motion** (Framer Motion, imported as `motion/react`).

### Easing curves (CSS custom properties)

| Variable | Value | Use |
|---|---|---|
| `--ease-out` | `cubic-bezier(0.23, 1, 0.32, 1)` | The single UI curve: entrances, exits, hovers, reveals |

There is no spring easing curve. The one Motion `spring` transition left in the app (`spring.hoverIn` in `lib/motionVariants.ts`) is for the chat FAB hover only.

### Duration guidelines

Durations live in `lib/motionVariants.ts` as the `duration` export and are mirrored as CSS custom properties in `globals.css`. No literal durations or easing curves outside that file.

- `duration.fast` (`150ms`): hovers, exits, tooltips
- `duration.base` (`200ms`): popovers, dropdowns, modals
- `duration.med` (`300ms`): crossfades, opacity beats
- `duration.slow` (`240ms`): reveals, page-level entrances
- `duration.hero` (`500ms`): the 404 page sequence, the one sanctioned exception
- `duration.strip` (`75s`, `--duration-strip`): one run of the strip's phrases on desktop; `duration.ticker` (`30s`, `--duration-ticker`) is the phone strip's
- Stat clips (`StatClip.tsx`): `--duration-clip-dot` (240ms, one dot's entrance), `--duration-clip-pulse` (2.4s, the signal dot's pulse), `--clip-lead` (300ms, the wait after load, while the matrix boot is still running) and `--clip-gap` (260ms, between clips), mirrored from `duration.clipDot`, `duration.clipPulse`, `CLIP_LEAD_MS` and `CLIP_GAP_MS` in `lib/motionVariants.ts`. The numbers never move: it is not a count-up, and the pulse pauses while the hero is off screen (`data-idle`)

### Common animation patterns

- **Hover lift**: `whileHover={{ y: -2 }}` on cards.
- **Scale tap**: `whileTap={{ scale: 0.97 }}` on buttons.
- **Mobile menu**: CSS grid-template-rows collapse (`0fr` → `1fr`) plus `visibility`, so the closed panel is removed from tab order and the accessibility tree instead of relying on `overflow: hidden` alone.

Rules: exits animate faster than enters; keyboard surfaces (command palette, shortcuts overlay) are near-instant.

### Reduced motion

`app/layout.tsx` wraps the app in `<MotionConfig reducedMotion="user">`, so every Motion animation respects the visitor's OS-level `prefers-reduced-motion` setting automatically. CSS animations and transitions are separately collapsed under `@media (prefers-reduced-motion: reduce)` in `globals.css`: movement (transforms) is dropped, opacity and color transitions are kept because they aid comprehension without triggering motion sickness.

---

## Copywriting Rules

- No em-dashes ( -- ) in UI copy. Use commas, colons, or restructure the sentence.
- Favor short, direct sentences.
- Section labels (eyebrows) are ALL CAPS via CSS -- write them in lowercase in JSX.
- Avoid filler words: "just", "simply", "very", "really".

---

## File Map

| File | Purpose |
|---|---|
| `app/globals.css` | CSS custom properties (color tokens, easing, animations) |
| `tailwind.config.ts` | Token mapping to Tailwind classes, font families, custom screens |
| `app/layout.tsx` | Font loading (DM Sans, DM Mono, Instrument Serif), `MotionConfig reducedMotion="user"` |
| `components/layout/Container.tsx` | Width-constrained wrapper |
| `components/layout/Section.tsx` | Numbered section with eyebrow + title (`/swoopy`) |
| `components/home/` | The homepage: `Hero` (the first-screen grid), `HomeSection` and `RowLink` (the sections below it) |
| `lib/homepage/` | The homepage's copy (`content.ts`: `ROLE`, `LEDE`, the strip), grid fractions (`grid.ts`) and timeline |
| `components/layout/Bento.tsx` | Hairline-grid card layout |
| `components/layout/Label.tsx` | Mono eyebrow label |
| `components/common/StackIcon.tsx` | Brand icon chips (simple-icons) |
| `lib/seo.ts` | `ogUrl()`, structured data helpers |
| `app/sitemap.ts` | `baseUrl` export + sitemap generation |

## Case study figures

Isometric drawings for the ShopOS stories: most loop, and one is driven by the reader. `lib/figures/pen.ts` draws the parts (boxes, drums, pipes, sunk windows, buttons) and tags them: `pose` (a place per step), `place` (the same with no move between), `show` (there at some steps), `lit` (in the accent at some steps: `solid`, `tint` or `ink`), `travel` (moves along a route when a step begins).

- Colour: the figure's surfaces and ink are mixed from the page tokens in `Figure.module.css`; the accent is `--signal`. The card's chip is the one literal exception (`--chip`).
- Failure is red: `cue(..., "bad")` swaps the accent for `--destructive`. Only for what failed.
- Motion: a loop's parts carry keys in seconds (`lib/figures/clock.ts`: `track`, `cue`, `when`, `ball`), eased by `ease.figureMove` and `ease.figureFall`. Let parts leave through a tunnel, a bin or a housing, so the loop has no seam. Stepped figures use `--duration-figure`, `--ease-figure` and `duration.figureRun`. Nothing moves by itself under reduced motion.
- A figure the reader drives sets `choose`: a labelled pin on each part and a hint under the drawing; the unpicked pin's dot pulses three times (`--duration-figure-invite`).
- Every line ends on something. Check with the anatomy skill's `lines.mjs` before shipping a change.

## Blog posts

The blog kit (spec `docs/superpowers/specs/2026-12-18-blog-kit-design.md`). Part 1 covers type, code, notes, tables and thumbnails; Part 2 figures and media. `/dev/blog-kit` (dev only) renders every piece through the real post pipeline. Part 4 wrote the rules down for agents as the `blog-kit` skill (`.claude/skills/blog-kit/SKILL.md`: which piece for which idea, captions, limits, the audit workflow); `lib/blog/skill.test.ts` fails when a registered piece or a limit drifts from it.

- **Scope:** the post page's `<article>` carries `prose post-prose`. Every kit rule sits under `.post-prose` in `app/globals.css`, so the case studies, which share `.prose`, keep their look. Never style a post through bare `.prose`.
- **Type:** the site's roles ("The type hierarchy"): the title outside the article `type-page`, body `text-reading` (15px) on the `--measure`, h2 `type-section` in Instrument Serif with no rule, h3 `type-item`. The meta line (date, reading time) is DM Mono `text-xs`, muted, tabular. Inline code is Fira Code at 0.875em on `--elevated` with a 1px `--border` and a 5px radius. Doto never appears inside a post.
- **Code fences** become `components/blog/CodeBlock.tsx`: framed like a drawn figure (the grey shell, the head with Copy on it, the code in a white `.code-card`; an `output` fence has no white card), with a head and Copy (`CopyButton`, the copy pattern of `CopyEmailTrigger`, through `lib/clipboard.ts`, which never throws). The head names the file from the fence's meta, otherwise the language (`languageLabel` in `lib/blog/codeMeta.ts`, "Text" when unknown):

  ````md
  ```ts title="lib/dismiss.ts" href="https://github.com/me/repo/blob/main/lib/dismiss.ts#L1-L4"
  ```
  ````

  Values are bare or quoted with either quote; a quoted value keeps spaces and `=`. `href` links the title (http and https only). `remarkCodeMeta` carries the meta through MDX. Fences marked `text` (diagrams) or `output` (a program's output, on `--elevated`) are not highlighted. Highlighting under `.post-prose` follows JetBrains' colour roles tuned to the site (Shashwat, 2026-12-19): keywords in `--signal`, strings terracotta (`#9a4a26`, dark `#e39a72`), numbers and constants ink-blue (`#2b56a6` / `#86aef0`), properties plum (`#7b3f8f` / `#cf9be0`), punctuation a softened grey, comments `--subtle` italic, the rest ink; each at least 5:1 on its card. The code itself (blocks and inline) is Fira Code (`lib/blog/codeFont.ts`, `--font-code`, ligatures on), loaded only by the post page and `/dev/blog-kit`; the code heads stay Plex Mono.
- **Notes** are GFM footnotes (`[^1]`). Markers are DM Mono `text-2xs` in `--signal`. From 1280px `components/blog/Sidenotes.tsx` copies each note into the right margin (200px wide, 40px right of the measure), level with its marker and pushed down when it would overlap the one above (`placeNotes`, 16px gap); the footnote section is then visually hidden but still read by screen readers. Below 1280px, or without JavaScript, that section is the endnotes. Notes are plain (DM Sans `text-sm`, muted), not `MarginNote`.
- **Contents:** `StickyScrollSpyTOC` sits on the left (`left-6`, from `xl`), so the right margin is free for notes.
- **Tables:** heads DM Mono `text-2xs` uppercase, `tracking-label`, muted; a `--border-strong` rule under the head row, `--line` between rows, no zebra, no outer box. The winning cell is the one bold cell (`**70%**`), drawn in `--signal`; one per table.
- **Figures** (`components/blog/figures/`, layouts in `lib/blog/figures/`): written as a parent tag holding part tags with string attributes, because `next-mdx-remote` strips `{...}` expressions. Bad input (an unknown actor, two `accent` parts, `value="1,840"`, a part outside its parent) fails the build with a message naming the figure.

  ```mdx
  <Flow title="..." caption="..."><Step label="/api/chat" note="..." /><Lane label="a question"><Step label="Gemini" /></Lane><Lane label="an email"><Step label="collect" fails="asks again" /><Step label="preview" accent /></Lane></Flow>
  <Sequence title="..." caption="..." actors="Browser, Backend"><Message from="Browser" to="Backend" label="GET /nudges/active" /><Work on="Backend" label="read the account" note="plan, credits" /><Message from="Backend" to="Browser" label="the list" dashed /></Sequence>
  <Grid title="..." caption="..." total="48" highlight="12" label="sends" />
  <Bars title="..." caption="..." unit="ms"><Bar label="Before" value="1840" /><Bar label="After" value="210" accent /></Bars>
  <Figure caption="...">hand-drawn SVG</Figure>
  ```

  `Flow` is HTML, not SVG (`components/blog/figures/Flow.tsx`, an ordered list, parsed in `lib/blog/figures/flow.ts`): numbered steps down a rail, each a mono name over a sans note; up to 6 main steps; `copies="a, b"` (2 to 4 chips), `fails="..."` (a red side note), one `accent`; at most one fork of 2 or 3 `Lane`s of 1 to 5 steps (numbered A1, B1), which end, or join when a main step follows. Lanes stack, and sit side by side once the card is 33rem wide (two) or 49rem (three); no word in a Flow may pass 22 characters, so nothing breaks inside a word. `Sequence`: 2 to 4 actors, up to 14 messages and `Work` steps (numbered), a transcript down a rail on phones. `Grid`: up to 200 squares, the first `highlight` in the accent. `Bars`: 2 to 8 bars, values plain numbers, text in ink and the accent on the mark only. The other kinds each draw a wide SVG (592 units, from `sm`) and a narrow one (268 units, at most 400px) from the same data; text is DM Mono 12 or 13 units, so never under 11px (`layoutProblems` in `lib/blog/figures/check.ts`, asserted by every kind's tests). Paint: ink lines and text, lifelines and unlit cells at 25%, notes 62%, labels 50%, boxes on `--card`, one accent idea in `--signal`. A drawn figure (`DrawnFigure`, through `DrawIn`) is framed like a project card: `.fig-shell`, `GalleryFrame`'s grey with a 1px `border-strong` edge, 12px corners and 2px (4px from `sm`) of padding, around `.fig-card`, a white (`--card`) 8px card holding only the drawing; under it, on the shell, `.fig-foot`: a count from the data on the left ("1 fork · 6 steps", "4 messages · 6 steps", "12 of 48 sends", "2 bars"), Replay and the speed on the right. A hand-drawn `<Figure>` keeps `FIGURE_CARD` (`components/common/figureCard.ts`), shared with the case studies. The caption states the takeaway; CSS labels it "FIGURE N" (small uppercase mono, no colon) in page order, the caption in sans at the same size. The draw-in (`DrawIn`, `--duration-figure-draw` 1s on the even `--ease-figure-draw` curve, `--figure-step` 160ms, labels fading over 60% of the draw; solid lines stroke on from their start, dashed ones are uncovered by a clip the way they run (`fig-reveal-r`/`l`/`d`/`u`), and each arrowhead lands at 75% of its line's draw) plays once as a figure first scrolls in; a figure already on screen at load, reduced motion and no JavaScript show the finished drawing. In the foot, `DrawIn` puts Replay and a speed toggle (`DRAW_SPEEDS`: 0.5x, 1x, 2x, in the code head's `code-copy` style): picking a speed replays at it, through `--figure-speed`, which every draw-in duration and delay divides by. The controls stay hidden until hydrated and are gone under reduced motion; the count stays.
- **Nudge playground** (`<NudgePlayground caption="..." />`, the nudge post only; `components/blog/figures/NudgePlayground.tsx` puts `nudge/Playground.tsx`, a client component, in a drawn figure's `.fig-shell`): the kit's one interactive figure. A plain pretend app window in the `.fig-card` (a header with "Workspace", Batch editor and the bell; a quiet canvas with a title and a composer; no landmarks), one nudge at a time. A slideshow shows the six in turn and loops: in, a dwell of `--duration-nudge-dwell` (6s), out, next. It runs only while the window is in view and plays each time it comes into view; hover or keyboard focus anywhere in the figure, and a hidden tab, hold it and keep the time left. There is no pause button: choosing a step stops it (the reader drives from then on, until the figure leaves the view and comes back), and under reduced motion it never plays, so the steps are the way through. The slideshow never moves focus, traps it, sets `aria-modal` or speaks: only what the reader opens does (a modal the reader opens takes focus and stops the slideshow; touching one the slideshow opened stops it too), and while it plays the toast does not time itself (pure rules in `lib/blog/slideshow.ts`). Under the card, on the shell, one slim row with no buttons in it, padded 8px (12px below, where the timeline runs) like `.fig-foot`: the count in mono `text-meta` in its own column, 12px before the copy, then the name (`text-ui`, medium, ink) and one short line on what the kind does (`text-ui`, muted), left-aligned in a block always exactly two lines tall (`2lh`) and clamped to two, so stepping never shifts the page (each line short enough to fit in a phone-width window), and along the row's bottom a 2px timeline, a segment per kind (past full, current filling over the dwell, future empty, full while stopped; `aria-current="step"`), each a button named "Show <kind>" with a taller invisible target (the row's full height on a coarse pointer). A visually hidden polite live line says what the kind does, then what the last press did; the slideshow's own changes stay quiet (`aria-live="off"`). Each kind comes in at its real place: a top banner that pushes the page down by growing its grid row and rotates three messages every 7s (a wide window: a slim bar tinted with `--signal`, an icon, an accent label, the sentence in ink, an accent link, dots whose current one is a filling pill; below a 30rem container: a small inset card with a short title and story-style segments, past full, current filling, next empty; the fill is the clock, `--duration-nudge-turn`, and hover or keyboard focus or a hidden tab pause it and keep the time left), a toast that rises above the composer and hides after 4s (`role="status"`, held the same way through `lib/blog/holdTimer.ts`), a floating card that rises 8px bottom right, a centre dialog and a gate that scale from 0.95 over a fading backdrop (focus moves in, Tab is trapped, Escape, the backdrop and their buttons close them, focus returns; the gate has no close button and Generate opens it too), and a badge (the bell's dot appears at once, the "New" tag fades; using either clears it). Motion is transitions on `data-open` (a nudge turned round mid-flight reverses from where it is): entrances `--duration-base` (the toast `--duration-slow`, the banner `--duration-med`), every exit `--duration-fast` (the banner `--duration-base`) and ease-out; the banner's opening and the dialogs on `--ease-drawer`, the rest on `--ease-out`. Reduced motion: fades only, and the banner still turns, its segment shown full. The step and message counters are pure (`lib/blog/nudgeSteps.ts`). Styles: the "Nudge playground" block in `app/globals.css`, tokens only. It names no employer.
- **Media** (`components/blog/media/`): `Still` (image or GIF, GIFs `unoptimized`, `alt` required), `Loop` (short, silent, plays in view, the case studies' `LoopVideo`, `VideoToggle` and `useVideoLoop`, now in `components/media/`) and `Demo` (a lazy poster and a play button; the `<video controls>` only after the press). One frame (`.post-media`: `--elevated`, 1px `--border`, 12px radius), a mono chip ("gif", "loop", "video", or `chip="loop · 6s"`), and a caption numbered "Image N:" or "Video N:". Before/after (`Compare`) is not built yet: `CompareFrame` needs product logos and no post has one.
- **Every post is on the kit** (`lib/blog/posts.test.ts`): a picture is a `Still` with a caption in other words than its alt, never a bare `<Image>`, and a diagram is a figure, never a `text` fence.
- **No literal paint** (verify check C38): no hex colour used as paint and no `text-[Npx]` in a post (fenced code, inline code and anchors excepted), `components/blog` or `lib/blog` (tests excepted).
- **Thumbnails:** `components/blog/PostGlyph.tsx`, the section glyph hashed from the post slug (`lib/glyph.ts`: `glyph`, `glyphAccent`) drawn large in the lower left of an 8:5 `--elevated` card: lit dots ink at 85%, unlit at 10%, one lit dot in `--signal`. It shows beside each `/blogs` row (from `sm`), at the top of the post, and on the post's `/og` card (`ogUrl({ glyph: slug })`, paper white dots and `#22c7ad`). A new post needs no drawing. Frontmatter `image` feeds only the BlogPosting schema. Post cards have their own OG version in `OG_VERSION` (`lib/seo.ts`): bump only the type whose card changed.

## Creative pages

`/creative` lists the films; `/creative/<slug>` is one film. The words, pictures and song data are one record per film in `lib/creative/`; the page is `components/creative/FilmPage.tsx`, drawn from its `sections`.

- **Full width.** A film page is the one page whose sections run to both edges of the screen, past the sheet's 1600px cap too. Its text still starts on one edge (`--edge` in `Creative.module.css`).
- **Colours are the film's**, the same in both themes and never used elsewhere: ink `#0d0c0b`, yellow `#f4b400`, grey `#c2bfba`. Sections between them use the site's own tokens. Song colours are soft and appear only with the songs: the sound graph, the tint behind them and under each feeling.
- **Type.** Section titles are `type-section`; small text uses the usual roles. The film sizes (`--film-title`, `--film-heading`, `--film-say`, `--film-lead`, `--film-name`) are for the film's own lines only.
- **The songs, one at a time** (`SongRoom.tsx`): one picture, one feeling, and the same picture out of focus behind the section. That background is a slight tint only (`--wall`), so the words keep the page's own colours (Shashwat, 2026-12-24). The film's own sound is the control, a range input: drag, arrow keys (one song a step) or swipe the picture. No cards, arrows, numbers or legend.
- **Brushstrokes** (`public/creative/stroke-1.svg`, `stroke-2.svg`) are masks, so they take any colour. They sit under section titles and song feelings, nothing else.
- **The painting** (`PaintClose.tsx`, engine in `lib/creative/paint/`) loads only when it is near. Selecting a bucket splashes inside the bucket; only the visitor's own strokes and throws mark the canvas. One glass bar under the buckets, on the same left edge, holds Brush it, Throw it and Start over; the paint shows through it, and the black pill slides between the first two. The brush stays the pointer over the buckets and dips into the one picked. Visitors can always mix their own colour.

## Project cards

`components/project/ProjectCard.tsx` is the one card (homepage, `/work/<org>`, `/projects`), in three sizes: `wide`, `half`, `third`. Its surface and two glows are mixed in oklch from one of six tones (`--card-haldi`, `--card-neel`, `--card-phiroza`, `--card-jamun`, `--card-mehndi`, `--card-geru`), tuned per theme in `ProjectCard.module.css`. `tone` is required on every project record; neighbours in a grid get different ones. Partner marks sit bottom right on work cards only. Up to 520px a card is its name, picture and marks, with no line of text. If a colour or glow moves, re-measure the title contrast on phones (at least 6.5:1 dark, 9.7:1 light when built).

## The timeline's tune

`--duration-tune-hit`, `--duration-tune-rest`, `--duration-tune-wave`, `--tune-step` and `--ease-tune` mirror `duration.tune*`, `TUNE_STEP_MS` and `ease.tune`. They follow the music, not the UI budget. Reduced motion changes colour only. The cursor over it is a sketched paper boat, `public/home/boat.png` and `boat@2x.png`, drawn by `node scripts/timeline-cursor.mjs`.
