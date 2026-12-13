# Homepage on a grid: design

> Superseded in part (2026-12-12): `docs/superpowers/specs/2026-12-11-intro-two-column-design.md` replaces this spec's "Desktop" first screen and its phone first screen (one spine, fixed-height rows, the sheet, the strip). The rest (type, sections, footer rules, motion) stands unless that spec says otherwise.

Date: 2026-12-10. Status: approved by Shashwat on 2026-12-10 (look in the visual companion, doc to start building; he will read it in full later).

Reference mockups (open in a browser; they are throwaway HTML, not code to port):

- `docs/superpowers/specs/2026-12-10-homepage-grid/desktop.html`: the whole desktop homepage. A switch at its bottom left toggles title face, hologram and a "Show faces" overlay that outlines every piece of text by font.
- `docs/superpowers/specs/2026-12-10-homepage-grid/phone.html`: the whole phone homepage on five iPhone sizes, each with a built-in overflow check and a line where its first screen ends.
- `docs/superpowers/specs/2026-12-10-homepage-grid/accents.html`: the accent options; spearmint was picked.

When this doc and a mockup disagree, this doc wins.

## Intent

Make the homepage read as a **design engineer's** site: minimal, organised, with one or two distinctive, tactile things. The reference was skh.design (a full-bleed hairline grid, a dark key top right, a wordmark sitting on a grid line, a black strip). Shashwat was explicit that it must **not be a copy**: the grid proportions echo it, but the lockup, the hologram, the dot-matrix timeline, the dot type and the badge are this site's own.

Success: a visitor gets who Shashwat is, the proof (1M+, 12+, 5+ yrs) and how to reach them on the first screen, and the rest of the page is calm, aligned and consistent, on a 320px phone as much as on a 1440px desktop.

Anti-goals: clutter; anything that looks like skh's exact layout or type; invented facts (every number and date comes from the data files); motion for its own sake; text that overflows its box at any supported width.

## Approaches considered

1. **Rebuild the homepage in place, in phases (picked).** Delete the old hero systems first (GTA 6 mode, Diwali, spinner), then tokens, then the new pieces, then phones, dark mode and the repo's gates. Each phase leaves the site building and passing its checks. Picked because the deletions shrink the code before anything new lands and nothing temporary has to be torn down. The phases are grouped into two PRs (below).
2. Build at a hidden route, then swap. Easy to compare, but doubles the homepage for the whole build, and the shared work (footer, tokens, deletions) lands on both anyway.
3. Restyle the current components in place. Smaller diffs, but `About.tsx` is built around the photo, spinner and phrase cycle; fighting it costs more than replacing it.

Shashwat's priority: the homepage first, everything else after.

**Delivery: two phases, two PRs** (Shashwat's call):

1. **Removal.** Delete everything under "What goes away". The current homepage keeps working without them: the hero keeps its layout, the photo becomes a plain static image (or is dropped if simpler), the headline phrase is static ("ship and scale"). CLAUDE.md, the verify script, the bundle scripts and `data/agent-memory.md` updated to match. Ships on its own.
2. **Update.** The new homepage, tokens, footer, phone layout and dark mode, as one PR. The live homepage switches in one go; it is never half-built. It replaces, and deletes once unused: `About.tsx` (the hero), `StatsTicker` (its job moves to the strip; keep `duration.ticker` and never name anything `Marquee`, check C13), `Closing.tsx` (becomes Say hi), the old `Footer.tsx` layout, the `.starter-pack-hang` placement and `data-badge-line`.

## What goes away

Delete outright, with their assets, tests, styles, flags, bundle scripts and verify checks, and update `CLAUDE.md` to say they are gone:

- **GTA 6 mode**: the hero restyle, star meter and spin trigger, the footer palm (`FooterPalm`), `data-mod="gta6"` and `modStyles.ts`, `GtaMode` / `GtaModeMount` / `lazy.tsx` / `useGtaMode` / `focusAfterMode`, the `GTA6_ENABLED` flag (C23) and its mutual-exclusion check with Diwali (C25), the hero-side music. **Keep Vice Hunt**: `games/vice-hunt/`, the existing `/vice-hunt` route (`app/vice-hunt/page.tsx`, `ViceHuntRoute`), the game UI it needs (`components/gta6/game/`, scene, hunt control), Vice FM (`track.ts`, the radio, `/dev/radio` and its API), `lib/gta6/score.ts` and `spotted.ts`. Move what survives out of the `gta6` naming into `vice-hunt` naming if it is cheap; the route keeps working either way. `VICE_HUNT_ENABLED` can go if nothing still needs it. `scripts/check-gta6-bundle.sh` becomes a Vice Hunt check (nothing from the game in the homepage's first load) or goes.
- **Diwali avatar**: `components/diwali/`, `lib/diwali.ts`, `DIWALI_ENABLED` (C22), `scripts/check-diwali-bundle.sh`, its assets. Shashwat chose to delete it, overriding the old "do not delete" note.
- **The spinning photo**: `SpinAvatar`, `spinSound`, `Goggles`, `AvatarHover`, the status ring, `public/video/spin-me-round.*`, `public/audio/mat-kar-lala.mp3`, the F-key shortcut.
- **The hero phrase cycle**: `HeroPhrase`, `lib/heroPhrases.ts` (+ test), `phraseSwapVariants` / `phraseWordVariants` and their tokens. The new lede is static.
- Anything else left with no importer after this (search before deleting; `components/LocalTime.tsx` and `lib/motionVariants.ts` reference the above).

## Tokens

### Accent: spearmint

**A new token** (the builder names it, e.g. `--signal`), not the existing `--accent`, which is the near-black ink that fills the default Button and other CTAs and must stay as it is. Scope for this project is the homepage and the global footer; other routes move to it in the later site-wide pass. It replaces amber everywhere the accent is used (the full stop in the wordmark, "Open to work", the live dot, side-project and "now" dots, hover captions under the numbers, link underlines where coloured, the focus ring if it takes colour).

| | Light | Dark |
|---|---|---|
| Accent | `#087068` (5.7:1 on paper) | `#22c7ad` (9.1:1 on the dark background) |

Both pass 4.5:1 for small text and the dataviz CVD check against the ink dots (light ΔE 30.6, dark 14.6). Grep for amber (`amber-300`, `amber-700`, `#b45309`); on the homepage and footer every amber use, the margin notes' ink included, becomes spearmint. Pin the hex values as tokens; no Tailwind palette names.

### Type: one rule, three faces

Scope: the homepage and the global footer. Doto stays the small label face (`font-label`) on other routes until the later site-wide pass; the homepage's own section-label meta row moves its number to mono.

| Face | Job | Where | Sizes |
|---|---|---|---|
| **Dot** (Doto 900) | Display | The stat numbers, section titles. Nothing else. | Display sizes only: 40px and up on desktop; on phones the scaled sizes below |
| **Sans** (DM Sans) | Content: anything read as words | Name, role, lede, index links, row titles, descriptions, FAQ, buttons, chips, strip phrases, links | Desktop 14 / 16 / 18 |
| **Mono** (IBM Plex Mono) | Metadata: values about the content | Dates, clock, counts, years, the email address, captions under numbers, legend/key, section number row, footer labels, tooltips' second line | Desktop 12 only; never a sentence |

Exceptions, both graphics rather than text: the wordmark (DM Sans 600) and "/ creatives" (DM Sans italic, about a third of the wordmark). Weights under 400 only at 28px and up, so "/ creatives" is 300 only where it renders at 28px or more and 400 below that (at 1024px wide and on phones it is smaller than 28px).

Desktop sans steps: 14 (controls, chips, small links), 16 (body, index), 18 (row titles, questions, lede). Section titles in Doto: `clamp(2.5rem, 1rem + 3.1vw, 4rem)`, line-height 1. Stat numerals: Doto 900 about 52px on desktop.

### Spacing

One scale: 8, 16, 24, 32, 48, 64. Content measure: `--measure` (the existing token; the mockup used 46rem). Section cells: 32 top, 64 bottom, content inset 48 from line 1. Rows: 24 above and below the hairline (48 between rows), 8 between a row's title and description; first and last rows flush with the cell's top and bottom edges.

### Colour of the grid

Lines `hsl(35 10% 87%)` on light. `--subtle` text must clear 4.5:1: the mockup's 58% lightness failed (2.9:1); 44% passes. Dark mode gets its own line, unlit-dot, glyph-dot and text values, picked and contrast-checked by the builder (the hologram stays pastel in both themes, like the badge).

## Desktop

### The grid

Hairline grid over the whole first screen (100dvh, min 640px), lines drawn with SVG or CSS from content edges, never arbitrary. Column lines at fractions of the width: **0.303 (L1), 0.48 (L2), 0.582 (L3), 0.745 (L4)**; the mockup's `layoutHero()` is the reference for every measurement. Row lines: the wordmark baseline (`base` = 45.5% of the height), the row under the lede/index (`r4`, measured from their bottoms + 2 gutters), and the strip's top (`floor`). Gutter `pad` = 1.25% of the width; every block is inset one gutter from its lines. L2 is drawn only above `base` and below `r4` (the lede cell spans L1 to L3). No line runs through a block of text. *Changed 2026-12-11 (final review): L3 is not drawn through the stats row, because the 12+ stat spans L2 to L4 and L3 crossed its caption and its evidence; below `r4` it is drawn only beside the dot-matrix timeline, from its top row to the strip.*

A soft cell highlight follows the pointer (snaps to the cell under it, 150ms, the merged lede cell treated as one). Hover devices only.

### Cells, first screen

- **Top left (0 to L1):** a 18px grayscale photo inline before "Shashwat Tripathi" (sans 16, 500), "Design engineer, Bengaluru" (sans 14, muted), then mono 12: live IST clock · "● Open to work" in the accent.
- **Badge cell (L3 to L4, top edge to base):** the starter pack badge hangs from the page's top edge, centred in this cell, resting above the baseline. Replaces `.starter-pack-hang` and the `data-badge-line` measurement; size from the cell (the mockup used min(118px, 60% of the cell)). Desktop only, as today. Its physics, foil and bubbles are unchanged. *Changed 2026-12-10 at Shashwat's request: there is no badge cell any more. The badge moved to the Get in touch cell (below), and that cell took this one's room: it spans L3 to the right edge in the first row, at every desktop width.*
- **Get in touch cell (L3 to right edge since 2026-12-10, was L4; top edge to base):** the grainy hologram fills the cell exactly (below the grid lines, inside them). On it: "Get in touch ↗" (tactile Button, default, mailto) and under it a smaller button showing `contact@shashwa7.in` (mono 12) with a copy icon that swaps to a tick for 1.6s and announces "Email address copied" in a polite live region. *Changed 2026-12-10 at Shashwat's request: from 1280px the hologram is not shown here; the cell is plain paper with the two buttons at its top left, and the starter pack badge hangs from the page's top edge in this cell, beside the buttons and never over them or their strap (`clear` and `gap` in `CELL_FIT`, `lib/starter-pack/layout.ts`), resting 36px above the baseline. At 1024 to 1279px the hologram stays, filling the wider cell behind the buttons, and phones keep it. L4 is drawn only below `base` now.*
- **Wordmark (L1 to L2, sitting on base):** "offcod8." in DM Sans 600, letter-spacing -0.045em, its **ink** (not its box) fitted exactly between L1+pad and L2-pad using canvas `measureText` bounding boxes, baseline 2% of its size above the line; the full stop in the accent. **"/ creatives"** in DM Sans 300 italic, about 0.34 of the wordmark size (shrunk if needed to fit L2 to L3), on the same baseline, starting at L2+pad.
- **Lede (L1 to L3, merged cell under base):** "I build interfaces that scale to millions and still feel hand-made." Sans 18, line-height 1.5, max about 34ch.
- **Index (L4 to edge, under base):** Work · Projects · Writing · Coffee, sans 16, each with a mono 12 count on the right, derived from the data, two digits ("03" in the mockup; Coffee shows "↗"), 28px rows, underline-on-hover.
- **Stats row (L1 to edge, r4 to floor):** three cells split on L2 and L4. Each: the number in Doto 900 (~52px) at the cell's top-left, a mono 12 caption under it: **1M+ users · 12+ shipped · 5+ years** (the captions are `heroStats` in `lib/stats.ts`: `c` is "users", "shipped", "years"; the mockups' "5 yrs" is superseded; "30+ AI models shipped" is not shown). Below them, across all three cells, the dot-matrix timeline (next section).
- **Strip (floor to bottom, 7.7% of the height, i.e. of max(100dvh, 640px); was ~11%, cut 30% on 2026-12-10):** black band, a slow ticker: "Open to work * Design engineer for AI and Web3 teams * contact@shashwa7.in" (shortened 2026-12-11, see `2026-12-11-intro-two-column-design.md`) (phrases sans 14, the address mono 12, asterisks muted). Pauses on hover; static under reduced motion. Needs a keyboard-reachable pause (WCAG 2.2.2) if it keeps moving.

### The dot-matrix timeline

An LED-board of dots under the three numbers, from L1+pad to the right edge minus pad.

- **Columns:** one per month, Jan 2022 to Dec of the current year (60 at the end of 2026). Derive the range and "now" from the date and the data; never hard-code Dec 2026.
- **Rows (8):** rows 0 to 6 carry the **years in dots**: each year's 12 columns spell its two digits ("22" to "26") in a 5x7 bitmap font (glyphs in the mockup's `DIG`), digit one at columns 0 to 4 of the year, digit two at 6 to 10, column 11 empty. Glyph dots are slightly darker than unlit dots. Ships are drawn over them: side projects on rows 3 and 4 (a second ship in the same month goes on the other row), work ships on row 5. Row 7, the bottom, is "where I was": a dot for every month employed, from the roles' start and end months in `lib/workData.ts` (the mockup showed Dehidden Jan 2022 to Dec 2025 and ShopOS Jan to Oct 2026; the data wins). The grid's bottom row touches the strip.
- **Colours:** work ships ink, side projects accent, "where I was" grey `#a8a29e` slightly smaller, unlit dots very light, "now" an accent dot that pulses (1.8s, off under reduced motion). Pitch = width / months; dot radius ~22% of the pitch, max 2.7px.
- **Data:** from `lib/workData.ts` and `lib/projectsData.ts` (dated items only). Items without a month (Mehfil, the ShopOS products) are not dotted; the 12+ explanation covers the ShopOS three. If the data does not carry months today, add them there, not in the component.
- **Key:** one line in the empty cell left of L1, on the bottom row's line: "● Work ● Side project ● Where I was" (mono 12, dots drawn like the matrix's own). Hovering a key item spotlights its row.
- **Spotlight:** hovering a number's cell (above the matrix) dims every lit dot except its evidence and swaps its caption (blur crossfade, 160ms) for the evidence line, in the accent: 1M+ → "Coinbase × Polygon NFT, Jun 2022" (and a dotted accent leader down to that dot; the project and month must exist in the data, keep the line next to the stat in `lib/stats.ts`); 12+ → "9 dated here, 3 at ShopOS in 2026" (counts computed from the data, never typed) (work dots + ShopOS months lit); 5+ yrs → "Jan 2022 to now" (the "where I was" row lit, year glyphs darken).
- **Tooltip** on any lit dot: project name (sans) and "Mon YYYY · where" (mono).
- **Boot:** on first view the lit dots fade/scale in column by column, ~11ms a column, once per page load. None under reduced motion.
- **Accessibility:** the SVG is `aria-hidden`; a visually hidden list carries every dated ship (the mockup's `.sr` block).

### Sections below

Order unchanged: Work, Writing, Currently, Projects, Questions (was "FAQ"), Say hi. Each is a two-cell row on the grid: a label cell (0 to L1) and a content cell (L1 to edge), one hairline on top, L1 drawn between them.

- **Label cell:** top: the existing `SectionLabel` pieces (3x3 glyph hashed from the label, the section number, a dotted leader, a short mono count: "3 roles", "3 latest", "19 tools", "3 of 6", "5", the email address for Say hi). Bottom-left: the **section title in Doto 900**. The number continues the page's count (the stats row is not numbered).
- **Linked sections (Writing, Projects):** the **whole label cell is the link** (to `/blogs`, `/projects`), with a 40px ↗ arrow at the title row's right end that nudges 3px up-right on hover; the cell tints slightly; keyboard focus outlines the cell. Accessible names "All writing", "All projects". The arrow is not a separate link.
- **Work:** the three org rows (logo 32px, name sans 18, dates mono 12, the summary from `lib/workData.ts` sans 16).
- **Writing:** the latest three posts (title, month and year).
- **Currently:** the stack in labelled rows (Core, Backend, Testing; label column 96px, mono 12, natural case), chips 30px.
- **Projects:** the three in `HOME_PROJECT_SLUGS` (Swoopy, Santul, Kiryouku) with their taglines.
- **Questions:** the existing five, as disclosures, answers ~64ch.
- **Say hi:** "Email me" (default Button, mailto) and "Copy email" (secondary, copy-to-tick), both 48px with 16px text: add an `xl` size to `components/ui/button.tsx` (h-12, text-base, px-6); never a height override on the call site (checks C26, C27), then three link cards (GitHub shashwa7-dev, LinkedIn in/shashwa7, X @offcod8): ~168px tall, the tactile surface, Phosphor icon top-left, ↗ top-right, name sans 18 and handle mono 12 at the bottom, the whole card the link, 1px press. One column under 900px. Still no headline (repo rule).

The margin notes (`MarginNote`) and the ChatBot stay as they are unless they collide with the grid; check them.

### Footer (layout level, every route)

Moves to the new design and stays in `app/layout.tsx`, so every page gets it. Four cells on the homepage column fractions (30.3% / 17.7% / 26.5% / 25.5%), hairlines between, one on top:

1. Identity: "offcod8. / creatives" small lockup (28px), "Design engineer, Bengaluru." and the lede, the live clock and "● Open to work".
2. Site: Work, Projects, Writing, Shelf, CV, Coffee (from `lib/siteLinks.ts`).
3. Elsewhere: GitHub, LinkedIn, X, Email, each with its handle in mono.
4. Extras: Souvenir card, Play Vice Hunt (`/vice-hunt`), For agents · llms.txt.

Then a bar: "© {year} Shashwat Tripathi" left, "Back to top ↑" right, with the bottom padding that keeps it clear of the dock.

### Dock

The global dock is hidden on the homepage while the first screen is in view and slides up (240ms, ease-out) once the visitor scrolls past ~85% of it. Other routes unchanged. Under reduced motion it fades instead of sliding.

## Phones

Reference: `phone.html`. One layout on every phone; nothing reflows into a different arrangement between 320 and 430.

**Width ranges (Shashwat's call):** the phone layout runs from 320 up to **1023px**; past 430 its scale stays at its cap (`k` = 1.1) and the layout stays centred at that width or stretches only its margins (builder's call, as long as nothing reads as a stretched phone). The desktop grid starts at **1024px**. The badge still appears only from 1280px; between 1024 and 1279 its cell stays empty paper. *Changed 2026-12-10 at Shashwat's request: there is no badge cell. From 1024 to 1279px the contact cell, L3 to the right edge, shows the hologram behind the buttons; from 1280px the badge hangs in that cell.*

- **Scale:** every type size, gap, line inset and the timeline pitch follow one factor `k = clamp(0.82, width / 390, 1.1)`, with floors. Implement with CSS (`clamp()` with `vw`) or one custom property; no per-device breakpoints. Type at 390 (floor): mono 11 (9.5), small sans 13 (11.5), body 15 (13), row titles 17 (15), section titles Doto 38 (30), numerals up to 40. Tap targets stay at least 44px for the Say hi buttons and link rows, 36px for footer links.
- **First screen grid:** margin lines at 20·k from each edge, a middle line at 60%. Rows: identity | Get in touch; wordmark | "/ creatives"; lede | index; stats; key and timeline; strip. Lines: the two margins, the middle line where two cells sit side by side, and the row lines. Nothing else.
- **Get in touch:** the hologram cell (middle line to right margin line, top edge to the first row line; never past the margin line) **is the link**: "Get in touch" and an ↗, bottom-left of the cell. The hologram drifts slowly on its own (14s, alternate) since there is no pointer; still under reduced motion.
- **Identity:** name, role, then "10:42 IST" and "● Open to work" on two mono lines.
- **Index:** sans 13·k, 23·k rows, counts mono.
- **Stats: a 2 + 1 grid.** Row one: 1M+ (L1 to middle line) and 12+ (middle line to right margin). Row two: 5+ yrs across the full width, heading the timeline. One hairline between the rows. All three numerals one size: the largest that fits every cell, 40·k at most. Captions one line each.
- **Timeline:** one band, 9·k a month, 8 rows, years in dots, in a horizontal scroller (only it scrolls sideways; the page never does), **opening scrolled to the end (now)**, with a 36px fade on whichever edge has more. Tap a dot for its tooltip. Key line above it, wrapping if needed. The band's bottom touches the strip.
- **Sections:** head on top (meta row: glyph, number, count right-aligned; then the Doto title, shrunk only if it would not fit, never under 28px), content below, 30·k side padding. No vertical lines through sections, no hairlines between rows (24·k of space instead). Dates sit under titles. Writing and Projects: the whole head is the link.
- **Currently:** Core chips shown; Backend and Testing folded behind a "Backend and testing · 13" disclosure.
- **Say hi:** both buttons full width, stacked, 48·k (min 44); the three links as one grouped card with three rows.
- **Footer:** identity across; Site | Elsewhere side by side; Extras inline; the bar. One rule, at the top.
- **No badge** on phones and tablets (unchanged rule).
- Every phone width from 320 to 430 must show no overflow (the mockup's overflow check is the test to reproduce in Playwright or by hand).

## Behaviour, motion and performance

- All new durations and easings as named tokens in `lib/motionVariants.ts` mirrored in `app/globals.css` (repo rule).
- **Hologram:** the badge's foil recipe (`lib/starter-pack/holo.ts` maths, the foil/glint/tint layers) reused, not copied: extract the shared parts. Grainy variant: the foil soft-focused and two grain layers (coarse overlay ~0.5, fine multiply ~0.22). The blur must be **baked** into a pre-blurred image (like `mascot-frost.webp` via a script), never a live `filter: blur`. Pointer tilt anywhere on the first screen slides the foil and the glint (12% easing per frame, rAF only while settling, nothing when idle, still under reduced motion). *Changed 2026-12-10 at Shashwat's request: not shown from 1280px, where the badge hangs in its cell; it then attaches no listeners and keeps no `will-change`.*
- Nothing animates on the homepage that the repo's motion audit rejected (section reveals, count-ups, list staggers).
- The homepage's first load must not grow: the matrix is static SVG plus a small client island for hover; the hologram, spotlight and copy buttons are small client components; the badge stays lazy as today.

## Repo rules this changes

Update `CLAUDE.md` in the same change as the code, and keep `scripts/verify-simplification.sh` passing:

- "No rails, no bands": add the homepage first-screen grid and section cells as a deliberate, homepage-only exception (hairlines, not bands). Keep C16 to C21's intent: no `Rails`, `Band`, `PageBand`.
- Remove the paragraphs for GTA 6 mode, the Diwali avatar, the hero intro line and goggles, the hero phrase cycle; rewrite the starter pack badge's placement; rewrite the dock paragraph (hidden on the homepage first screen); update the closing section and the footer notes; drop or replace checks C22 to C25 and the bundle scripts that test deleted features.
- The section label row stays the sanctioned element; its title moves to the cell's bottom-left in Doto on the homepage.
- The homepage markdown rendition (`app/markdown/route.ts`) carries the new lede and stats wording.
- Starter pack tests that pin its placement (`HANG`, `layout` in `lib/starter-pack/layout.ts`, the `data-badge-line` measuring in `StarterPack.tsx`) move to the badge cell; physics tests stay untouched.
- `data/agent-memory.md`: the new lede/positioning ("I build interfaces that scale to millions and still feel hand-made"), "design engineer", stats wording ("5+ yrs building web apps"), no GTA or Diwali easter eggs, the footer's links.
- No em-dashes anywhere in new copy.

## Accessibility checklist

Focus ring on every link, button and summary; the whole-cell links have one accessible name each; the matrix has its text alternative; the copy buttons announce; contrast as above on both themes; reduced motion covers the boot, the pulse, the hologram, the ticker, the dock and the spotlight crossfade; `100dvh` for the first screen; the phone timeline scroller is keyboard-focusable with a name.

## Left to the builder

Component boundaries and file layout; how the grid is drawn (SVG overlay or CSS); whether `k` is a custom property or per-property `clamp()`; how the hologram shares code with the badge; dark-mode values (checked against contrast and the dataviz validator); the Vice Hunt file moves; test choice (vitest for the pure pieces: matrix layout, glyph placement, month mapping, stats wording; Playwright or manual for overflow). Shashwat verifies visuals himself: keep the build, lint, test and script gates, skip browser automation.
