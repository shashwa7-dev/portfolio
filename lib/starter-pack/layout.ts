/**
 * The badge's geometry and where it hangs, per screen. Pure: the component
 * passes the box width, the hero column's width (`--measure`), the big
 * headline's box (measured from `[data-badge-line]`) and the strap's length.
 *
 * The badge is a paper ID card in card units (256 x 368, twice the spec's
 * design units): a 60-unit side strip on the left, the window with the figure
 * on the right, and a slot centred at the top for the clip.
 *
 * - `hang`: desktop, the hero column's top-right corner (where the hero's
 *   social row used to be). The page box spans the full width; the card's
 *   right edge sits on the column's content edge and, at rest, its bottom on
 *   the bottom of the big headline ("I build interfaces that...").
 * Tablets and phones get no badge: their GPUs pay too much for its 3D layers.
 */
export type Variant = "hang";

/** The badge in card units; `strip` is the side strip's width. */
export const CARD = { w: 256, h: 368, radius: 20, strip: 60 } as const;
/** The band along the badge's bottom that holds the shipped button, straight on the blur (no fill). */
export const PANEL = { h: 98 } as const;
/**
 * The bubbles' box, card units from the badge's top left: the window above the
 * panel. Their host is clipped to this height (`.balls`), so when the floor
 * opens they drop out of sight at the panel's top edge.
 */
export const WINDOW = { x: CARD.strip, y: 0, w: CARD.w - CARD.strip, h: CARD.h - PANEL.h } as const;
/**
 * The figure's box, card units from the badge's top left. It runs the whole
 * card under the strip: cropped cap to waist (175% of the card's height), at
 * the mascot's aspect (262 x 829), centred a little right so the face clears
 * the strip. The sharp figure and the strip's frosted copy both use this box,
 * so they line up by construction.
 */
const FIGURE_H = CARD.h * 1.75;
const FIGURE_W = (FIGURE_H * 262) / 829;
export const FIGURE = { x: (CARD.w - FIGURE_W) * 0.58, w: FIGURE_W, h: FIGURE_H } as const;
/** The centre of the clip's slot, card units from the badge's top left. */
export const HOLE = { x: CARD.w / 2, y: 17 } as const;

export const HANG_BOX_H = 900;

/**
 * The hero-corner placement, picked by Shashwat in a trial on 2026-12-07.
 * Size: the scale at which the card would fit between `topGap` below the
 * screen's top and `clearGap` above the headline's top (at most `maxScale`),
 * then `grow` (10%) bigger; about 121 CSS px wide on a 1440 screen. Then it is
 * lowered so its bottom rests on the headline's bottom. CSS px throughout.
 */
export const HANG = {
  /** The hero Container's side padding (`px-6`): the column's content edge. */
  padding: 24,
  topGap: 10,
  clearGap: 16,
  maxScale: 0.5,
  grow: 1.1,
  /** Card units: the strap starts above the screen until the headline is measured. */
  anchorY: -40,
} as const;

/** The big headline's box, CSS px from the hang box's top. */
export type HeroLine = { top: number; bottom: number };

/**
 * Desktop placement; `Variant` is kept so a future screen size can add its own
 * branch. `rope` is the strap's length at rest, in card units. With no `line`
 * yet, the card hangs at `maxScale` from above the screen.
 */
export function layout(_variant: Variant, width: number, measure: number, line: HeroLine | null, rope: number) {
  const scale = line
    ? Math.min(HANG.maxScale, (line.top - HANG.clearGap - HANG.topGap) / CARD.h) * HANG.grow
    : HANG.maxScale;
  // At rest the card's top hangs `rope - HOLE.y` below the anchor.
  const anchorY = line ? line.bottom / scale - CARD.h - (rope - HOLE.y) : HANG.anchorY;
  const columnRight = (width + measure) / 2 - HANG.padding;
  const anchorX = columnRight / scale - CARD.w / 2;
  return { scale, w: width / scale, h: HANG_BOX_H / scale, anchorX, anchorY };
}
