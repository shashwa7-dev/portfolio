# The badge in the hero's corner

Date: 2026-12-07. Size: a small change. Picked by Shashwat from a throwaway trial on the dev server, then built properly.

## Intent

The starter pack badge used to hang in the page's right margin, beside the hero column. With the hero's social row gone (its links now live on the badge), Shashwat wanted the badge in that row's old place: the hero column's top-right corner, as part of the header rather than floating beside it.

## Decisions (Shashwat's, from the trial)

- **Where:** the card's right edge on the hero column's content edge (`--measure` less the Container's 24px padding).
- **Height:** at rest, the card's bottom sits on the bottom of the big headline ("I build interfaces that ship and scale to millions."), so it reads as aligned with that block.
- **Size:** smaller than the margin version. First fitted between 10px below the screen's top and 16px above the headline's top (at most 0.5), then made 10% bigger: about 121 CSS px wide on a 1440 screen, against 160 before.

## Approaches

1. **Measure the headline in the browser and place the card from it (chosen).** The headline's box depends on fonts, width and the cycling phrase, so only the page knows it. `About.tsx` marks the headline `data-badge-line`; `StarterPack.tsx` measures it (on resize, and through a `ResizeObserver` for a late font or a rewrap) and passes it to the pure `layout()`.
2. **Fixed numbers per breakpoint.** Simpler, but it drifts whenever the copy, the type scale or a font changes. Rejected.

## How it is built

- `lib/starter-pack/layout.ts`: `HANG` (padding, gaps, max scale, grow, fallback anchor) and `layout(variant, width, measure, line, rope)` returning the scale, the box and the anchor (x and y). With no headline measured yet it hangs at 0.5 from above the screen. The old margin constants (`HANG_SCALE`, `HANG_CLEARANCE`, `HANG_EDGE`, `CARD_W`) are gone.
- Tests (`layout.test.ts`): right edge on the column's content edge at every width from 1280 to 2560; bottom on the headline's bottom; size; top below the screen's top; the fallback; and that the headline mark and its reader stay in step.

## Left to the builder

- The headline's first line can run under the card's left edge on narrow desktop widths; Shashwat judged the trial look fine.
