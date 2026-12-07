/**
 * The badge's geometry and where it hangs, per screen. Pure: the component
 * passes the box width and the hero column's width (`--measure`).
 *
 * The badge is a paper ID card in card units (256 x 368, twice the spec's
 * design units): a 60-unit side strip on the left, the window with the figure
 * on the right, and a slot centred at the top for the clip.
 *
 * - `hang`: desktop, the header's top-right corner. The page box spans the
 *   full width; the badge is pinned HANG_EDGE in from the screen's right edge
 *   and scaled so it stays HANG_CLEARANCE clear of the hero column.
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

export const CARD_W = CARD.w;
export const HANG_BOX_H = 900;
/** 0.625 is the size Shashwat asked for (the badge 160 CSS px wide, 25% up on 128); every desktop margin fits it. */
export const HANG_SCALE = { min: 0.5, max: 0.625 } as const;
/** CSS px kept clear between the card and the hero column. */
export const HANG_CLEARANCE = 40;
/** CSS px from the card's right edge to the screen's right edge. */
export const HANG_EDGE = 32;

/** Desktop placement; `Variant` is kept so a future screen size can add its own branch. */
export function layout(_variant: Variant, width: number, measure: number) {
  const margin = (width - measure) / 2;
  // The card's width must fit the margin less the clearance and the edge inset.
  const scale = Math.min(HANG_SCALE.max, Math.max(HANG_SCALE.min, (margin - HANG_CLEARANCE - HANG_EDGE) / CARD_W));
  const anchorX = (width - HANG_EDGE) / scale - CARD_W / 2;
  return { scale, w: width / scale, h: HANG_BOX_H / scale, anchorX };
}
