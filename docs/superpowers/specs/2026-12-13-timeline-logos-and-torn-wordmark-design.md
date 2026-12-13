# Timeline logos and the torn wordmark

Date: 2026-12-13. Status: audited (see "Audit" at the end); Shashwat asked for the audit and a handoff, so confirm his approval before writing the plan. Branch: `homepage-grid` (stacked on `homepage-removal`), after the intro plan (`docs/superpowers/plans/2026-12-11-intro-two-column.md`, complete).

Mockups (git-ignored, served by the visual companion): `.superpowers/brainstorm/8203-1797152934/content/`. The ones this design follows: `timeline-logos-drift-v2.html` (variant B, desktop), `timeline-logos-phone-b.html` (phone 1), `wordmark-c.html` (C1). The SVG filter values below come from those files.

## Intent

Two changes to the homepage's first screen, both Shashwat's:

1. **Logos on the timeline.** A visitor should see who the dots were for without reading anything: Coinbase and Polygon (clients in the Dehidden years), ShopOS (the job) and Swoopy and Santul (side projects). The timeline already says when; the logos say who.
2. **A torn wordmark.** "offcod8." gets a distortion treatment from his references (a smeared "distortion", tilt shift, fluid destruction, ripple, and a "RESTORE" sheet): the left of the word torn and brushed, clean by the end. It gives the brand an edge the clean DM Sans wordmark lacks.

## Goals

- The five logos, in colour, stand in place of their dots in the dot-matrix timeline, at every width.
- On desktop (from 1024px) the same five logos, bigger and named, drift slowly as a backdrop across the top right of the timeline cell, at 50% opacity, behind the dots.
- "offcod8." is torn and brushed on its left, clean from about the middle, in both themes, at first paint.

## Non-goals

- No legend. Tried (a three-line legend in the key cell) and dropped as cluttered; it also did not fit the backdrop's clear foot at 1024x640.
- The key is unchanged: "2022 to now" over the three dot kinds (dropping the title was considered and not taken).
- No drifting row below 1024px (Shashwat: "no strip on mobile or smaller devices"). Phones and tablets get the logos as dots only.
- The logos (in the matrix and in the drift row) are the only colour added; the backdrop photo stays grayscale and nothing else on the first screen changes colour.
- No other logos (Play AI, Cope.Studio, Dehidden itself) unless he adds them later.
- The black LED strip is unchanged on every width.

## Anti-goals (a failure even if it works)

- The logos crowd the timeline so the dots and year glyphs stop reading. Where a logo and a dot or glyph meet, the timeline wins: it is drawn above the drifting row.
- The wordmark reads as broken or loads clean and tears late. The tear must be there at first paint, with no layout shift and no JavaScript.
- A second motion that never stops: the drifting row must pause off screen, in a hidden tab, under reduced motion, and when the visitor pauses the strip.
- First-load JS grows: neither change needs client JavaScript.

## Decisions (Shashwat's)

### Timeline logos

| Logo(s) | Replaces the dot at | Why that dot |
|---|---|---|
| Coinbase and Polygon, overlapping | col 5, row 5 (Jun 2022, work) | the Coinbase × Polygon NFT drop (slug `coinbase-polygon-nft`, also the 1M+ reach dot) |
| Polygon | col 17, row 5 (Jun 2023, work) | Polygon Copilot (`polygon-copilot`) |
| ShopOS | col 48, row 7 (Jan 2026, "where I was") | the first month of the ShopOS span; the rest of the span stays dots |
| Swoopy | col 57, row 4 (Oct 2026, side) | the side project `swoopy` |
| Santul | col 57, row 3 (Oct 2026, side) | the side project `santul` |

(Columns and rows as `buildTimeline` computes them today, start year 2022; they move with the data, never hard-coded.)

- In colour, round, a little larger than a lit dot (about 1.25 x the matrix pitch from 1024px; at least 14px on phones, where the pitch is 9px), with a thin ring in the page colour so overlapping logos separate.
- **Desktop only, the drift row:** the five logos, each followed by its name (Coinbase, Polygon, ShopOS, Swoopy, Santul) in DM Sans 600, drift right to left in a band across the top right of the timeline cell: about 72% of the cell's width from its right edge, from its top `--pad` down about 20% of the hero's height; logos about 7.5% of the hero's height, names about 5%, gaps about 7%; the whole row at 50% opacity, faded in at both ends (mask stops about 18% and 82%), drawn **behind** the matrix (the timeline's z-index above it), never over the key or the 1M+ leader's cell edge.
- The drift's speed matches the strip's (about 14px/s at 1440x900); it pauses on hover (hover devices), while the hero is off screen or the tab hidden (`[data-hero][data-idle]`), when the visitor pauses the strip, and stands still under reduced motion. Without JavaScript it drifts, as the strip does.
- CLAUDE.md bans "a hero brand row or a standalone brand strip". **This row is Shashwat's explicit exception** (2026-12-13): record it in CLAUDE.md's `lib/clients.ts` row and "Homepage first screen" bullet so no later agent removes it as a violation, and say it lives only inside the timeline cell, behind the dots, from 1024px.

### Wordmark (C1)

- The word stays DM Sans 600, the same size, fit and baseline (`.home-mark-row`, `fitMark`, `wordmark.test.ts` unchanged in what they pin).
- Two layers of "offcod8.": the clean word masked to show from about 22% (transparent) to 48% (opaque) of its width, and a torn copy masked opaque to 30%, gone by 52%, over it.
- The tear: an SVG filter (fractal noise, `baseFrequency` 0.02 by 0.16, 3 octaves, a fixed seed; a displacement of about 0.22em; a fine-grain alpha mask that punches small holes, from the mock's `#tear`). Because the wordmark's size comes from container units, the displacement must scale with the font size (for example `primitiveUnits="objectBoundingBox"` or a filter sized from the same cq value), so the tear looks the same at 1024 and 2560 and on phones.
- The full stop stays spearmint and clean (it is on the clean right side).
- "/ creatives" is untouched.

## Approaches considered (how to build the logos)

1. **Logos inside the matrix's own SVG, and a CSS-only drift row** (chosen: the controller's pick, which Shashwat did not overrule). Each logo is an `<image>` clipped to a circle in the server-rendered SVG at its dot's cell, so it scales with `--mx-pitch` everywhere with no layout JavaScript; the drift row is server-rendered markup animated by CSS, like the strip (`Strip.tsx`, `--duration-strip`), duplicated once for a seamless loop and hidden from screen readers.
2. HTML logos laid over the SVG, placed in pitch units like `.matrix-leader`. Easier per-logo hover, but more markup and a second positioning system to keep in step with the matrix. Rejected.

The torn wordmark has one sensible build (two layers, a static SVG filter, CSS masks, all server-rendered); a canvas or a baked image was not considered, because the wordmark is fitted by CSS at first paint and a baked image would not fit every width.

## Constraints

- CLAUDE.md binds: no em-dashes; motion values as tokens in `lib/motionVariants.ts` mirrored in `app/globals.css` (and `lib/homepage/tokens.test.ts`); 1024px edges in range syntax; never name anything `Marquee` (verify C13): call the row the "logo drift" or similar; Phosphor and simple-icons only for icons (the logos here are brand images, not icon components); the strip stays the invisible pause button (WCAG 2.2.2).
- Homepage first-load JS stays at or under 274185 bytes (`scripts/home-first-load.sh`); this design adds none.
- `bash scripts/verify-simplification.sh`, `npm test`, `npx tsc --noEmit`, `npm run lint` (0 errors) stay green.
- The hero is exactly `--hero-h` tall; nothing here may grow it (the drift row is absolutely placed inside the timeline cell).
- Contrast: the drift row is decorative (aria-hidden) and sits at 50%; its names are not body text. The timeline's dots and glyphs keep their contrast because they are drawn above it.
- Data, not constants: the logo for each dot comes from the data. Coinbase and Polygon are in `lib/clients.ts` (`img`); a work project names its partners (a new optional field on the project in `lib/workData.ts`, for example `partners: ["Coinbase", "Polygon"]` on `coinbase-polygon-nft` and `["Polygon"]` on `polygon-copilot`, resolved against `clients`); ShopOS uses its organisation's `logo`; side projects use the existing optional `icon` field in `lib/projectsData.ts`. `buildTimeline` puts the resolved logos on the dots it already builds.
- Assets: small square copies for the matrix and the drift (for example 96px WebP in `public/home/logos/`, made by a script from the sources, with a freshness test like the backdrop's), so the page does not load the 400px client images. Sources: `public/clients/client_coinbase.png`, `public/clients/client_polygon.jpg`, `public/images/shopos.jpeg`, `public/swoopy/icons/swoopy.svg`, `public/projects/santul-icon.webp` (the 48px PNG is too small for the drift row).
- Accessibility: the matrix and the drift row stay `aria-hidden`; the screen-reader list under the matrix (`ShippedList`) names the partner on the Coinbase × Polygon and Polygon Copilot entries if it does not already.
- Agent memory: no fact about Shashwat changes (the partners are already in `data/agent-memory.md`); the reviewer confirms.

## Calls the controller made (Shashwat can overrule)

- **Santul's logo:** supplied by Shashwat on 2026-12-13, now `public/projects/santul-icon.webp` (512 x 512, his app icon: a lime and a paper half-disc split by a slash on a near-black rounded square). Use it as the source like the others; at dot size, crop to the round mark or keep the dark square inside the circle, whichever reads better (builder's call, checked on screen by Shashwat).
- **Pausing:** pausing the strip pauses the drift too, so one control stops all motion on the first screen.
- **No "resolve on hover"** for the wordmark: it stays torn and static (CLAUDE.md is strict about added motion; he did not ask for it).
- The drift row's names are DM Sans 600 in `--foreground` (words, so DM Sans by the type rule).

## Builder check answers

A fresh reviewer read this as its builder. Answered (Shashwat's earlier picks) or settled as controller calls:

1. **Drift row logos: in colour** (Shashwat picked colour for the logos; the drift mock he approved was in colour). The 50% opacity is the whole row's.
2. **A logo is its dot** (controller's call): the logo takes the dot's place in the same `.lit` element's role, so it keeps the dot's data attributes, tooltip, hit target, spotlight dimming, boot entrance and the `data-idle` pause hooks; the 1M+ leader still ends at the Jun 2022 cell. Only the drawing changes (an image in a circle instead of a filled circle).
3. **Collisions** (controller's call, as in the approved mocks): Coinbase and Polygon share the Jun 2022 cell, offset about 0.35 pitch left and right of its centre, Polygon on top; Swoopy (row 4) and Santul (row 3) overlap by about a quarter pitch, Santul on top; each logo's ring in the page colour separates them. A logo may cover parts of neighbouring unlit dots and year glyph cells (accepted in the mocks); it must not cover another lit dot's centre.
4. **Reading the strip's pause** (controller's call): CSS only, for example `[data-hero]:has(.strip[data-paused])` on the drift track; no new JavaScript.
5. **Layers** (controller's call): the drift row sits inside the timeline cell, above the backdrop photo (which is already cleared behind the timeline) and below the matrix; it never covers the key, the stats or the lede.
6. **The torn wordmark's layers** (controller's call): the torn copy is absolutely positioned over the clean word inside the same `aria-hidden` row, so the fit, the measured width and the accessible name do not change. The tear may spill about a quarter em into the cell's padding and is clipped at the cell's edges; it never crosses L1.
7. **Santul's logo** (Shashwat supplied it): `public/projects/santul-icon.webp` goes through the same logo script as the others, so the freshness test covers it.

## Left to the builder

- Exact sizes, the drift duration (from the strip's px/s), the logo ring, the filter's units and seed, the mask stops within the ranges above, and how the drift row reads the strip's paused state.
- Tests: pure helpers in `lib/homepage/` with vitest (the logo resolution in `buildTimeline`, the drift's duration from its width, the CSS rules pinned the way `tokens.test.ts` and `grid.test.ts` pin today's).
- Manual checks for Shashwat in the handoff: the logos and drift at 1024x640, 1440x900, 1920x1080 in both themes; phones at 320 and 390; the torn wordmark at 1024, 1440, 2560 and on a phone; pausing the strip stops the drift.

## Audit (2026-12-13, against the code at `12bae84`)

- **The wordmark cell does not clip today** (`.home-hero > [data-cell="wordmark"]` has no `overflow`). The tear moves pixels up to about half its displacement each way (about 0.11em, some 17px at 1440x900), which is about one `--pad` (18px there): unclipped, the torn left edge would reach L1. The plan must add `overflow: clip` to the wordmark cell (it holds only the row, whose bottom sits a `--pad` minus 0.049 of the mark above the cell's foot, so nothing it needs is cut), and check the phone wordmark cell the same way.
- **No side project sets `icon` yet** (`lib/projectsData.ts` declares it, no entry uses it): the plan adds it to `swoopy` and `santul`.
- **Coinbase and Polygon are already paired twice**: `lib/clients.ts` and `NFT_PARTNERS` in `lib/stats.ts` (the 1M+ stat's `orgs`, same image paths). The new `partners` field must not make a third copy: resolve it against `clients`, and have `NFT_PARTNERS` read the project's partners (or note why not).
- **The strip's pause is a DOM attribute**: `Strip.tsx` renders `.strip[data-paused]`, so the CSS-only `:has()` route in answer 4 works without new JavaScript.
- **The 1M+ dot is the Coinbase × Polygon NFT** (`heroStats[0].evidence.slug` is `coinbase-polygon-nft`), so the leader ends on the Coinbase and Polygon logos, as intended.
- No em-dashes in this document.
