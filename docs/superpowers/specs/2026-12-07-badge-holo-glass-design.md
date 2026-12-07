# Badge: holographic glass strip and the dot mark

Date: 2026-12-07. Size: a small change on top of the compact badge (spec `2026-12-07-compact-badge-design.md`, branch `compact-badge`).

## Intent

Shashwat wants the badge's offcod8 strip to feel like a piece of holographic glass, using the site's dot mark as the brand. He also wants the faint dot-matrix brand mark behind the homepage header removed, because the badge carries the brand now.

## Approaches (compared in the Visual Companion)

- What the glass shows: **A, the figure behind frosted glass** (picked), B a clear hard case over the whole badge, or C see-through to the page (needs live blur, and shows an empty page).
- The holo finish: H1 iridescent film, H2 laser-etched lines, or **H3, film plus an etched mark** (picked).
- Colour and strength: **the reference foil's palette, strong**, with **no diagonal lines** (picked). The reference is a periwinkle foil with a pink bloom and yellow-green and aqua bands crossing in an X. Mockup: `.superpowers/brainstorm/27475-1796650374/content/badge-holo-v2.html`, "strong", without the `.lines` layer.

## Decisions

1. **Remove the background brand mark.** Delete `BrandBackdrop.tsx` and `BrandBackdropFill.tsx`, their mount in `app/page.tsx`, their CSS and keyframes and the `--duration-backdrop-*` tokens in `app/globals.css`, the GTA mode line that hides them (`components/gta6/modStyles.ts`), and their `CLAUDE.md` bullet. `brandBitmap.ts` stays, because it now feeds the badge. Anything in it that only the backdrop used goes.
2. **The figure runs the whole card.** The mascot cover spans the full 256-unit width (cropped as now, centred a little right so the face clears the strip). The bubbles keep dropping into the window to the right of the strip, unchanged.
3. **The strip is frosted glass** over the figure's left edge, with these layers from back to front:
   - a pre-blurred copy of the figure (a committed webp, since there is no live `filter: blur`)
   - a light white tint (the "strong" tint from the mockup)
   - the foil
   - a soft glint
   - the type
   - a bright 1px edge on the right
4. **The foil** is the reference palette at the strong strength:
   - periwinkle `#a7b6f4`, lilac `#c4a9f3`, pink `#f2a7e3`, pale yellow `#f6eea4`, yellow-green `#bdf1ac`, aqua `#92ecd9`, sky `#9ccaf5`
   - laid out as a conic sweep with a pink bloom and a yellow band at its heart, on one oversized layer at about 0.8 opacity, normal blending
   - no diagonal lines
5. **It shifts with the angle.** Each frame, the foil layer's transform (and nothing else) follows the card's swing angle and the mouse tilt, so the colours slide as the badge turns. Writes are skipped when the angle hasn't changed. The glint sweeps the same way at a different rate. No CSS variable on the card changes per frame (the starter pack rule stands). Under reduced motion it stays still at a fixed angle.
6. **The dot mark is the brand.** The 31x31 mark sits at the top of the strip, in place of the amber dot. Its lit dots are etched: a mask over a second foil layer in deeper versions of the same hues (`#5b6fe0`, `#8a5fe0`, `#d94fbf`, `#cdb22a`, `#4fbf6f`, `#1fb8a8`, `#3f97e0`), moving with the main foil. Its unlit dots show as ink at 10%. "offcod8." and "08" keep their places below it.

## Non-goals

No change to the bubbles, the button, the strap or the physics. No new theme. No live blur or backdrop filter.

## Left to the builder

- How the blurred figure is produced: a one-off script with `sharp` (already installed), regenerated when `mascot.webp` changes.
- The exact mapping from angle and tilt to the foil's offset.
- How the mask is made from `brandBitmap.ts`.
- Re-running `og` or other renders is not needed: nothing else draws the badge.
