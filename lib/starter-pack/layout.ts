/**
 * The badge's geometry and where it hangs, per screen. Pure: the component
 * passes the badge cell (measured from `[data-badge-cell]`, with the buttons'
 * right edge from `[data-badge-clear]`), the strap's length and its own box,
 * the hero's.
 *
 * The badge is a paper ID card in card units (256 x 368, twice the spec's
 * design units): a 60-unit side strip on the left, the window with the figure
 * on the right, and a slot centred at the top for the clip.
 *
 * - `hang`: desktop from 1280px, the first screen's identity cell (rows 1 to
 *   2, from the left edge to L1, down to `base`; spec
 *   docs/superpowers/specs/2026-12-11-intro-two-column-design.md). The card
 *   hangs from the page's top edge with its right edge `inset` inside L1,
 *   clear of the name block and the buttons, and at rest its bottom is 36px
 *   above the baseline. When the cell is too narrow to leave `minWidth`, the
 *   card is hidden (`visible: false`).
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
 * The portrait's box, card units from the badge's top left. The photo is a
 * full-bleed poster portrait (640 x 800): it covers the whole card at its own
 * aspect, flush left, so the face (centred in the photo) lands in the window
 * right of the strip and no edge is left bare under it. The sharp photo and
 * the strip's frosted copy both use this box, so they line up by construction.
 */
const FIGURE_H = CARD.h;
const FIGURE_W = (FIGURE_H * 640) / 800;
export const FIGURE = { x: 0, w: FIGURE_W, h: FIGURE_H } as const;
/** The centre of the clip's slot, card units from the badge's top left. */
export const HOLE = { x: CARD.w / 2, y: 17 } as const;

/**
 * The badge cell's placement, CSS px. The card is 60% of the cell's width, at
 * most `maxWidth`, and rests `rise` above the baseline. It keeps `gap` clear
 * of the name block and buttons and `inset` clear of the cell's right edge,
 * shrinking to fit between them, and is hidden when less than `minWidth`
 * would be left.
 */
export const CELL_FIT = { share: 0.6, maxWidth: 118, rise: 36, gap: 16, inset: 16, minWidth: 64 } as const;

/**
 * The strap's segment count (held equal to `LANYARD.segments` by a test; this
 * file cannot import lanyard.ts, which imports it) and the shortest a segment
 * may be: today's 22, so a short screen gets a strap no stiffer than before
 * and the card rests a little lower than `rise` instead.
 */
export const STRAP = { segments: 11, minSegLen: 22 } as const;

/** Before the cell is measured: the base size, the strap starting above the screen (card units). */
export const FALLBACK = { scale: 0.5, anchorY: -40 } as const;

/**
 * The badge cell, CSS px from the badge root's top left (the root covers the
 * hero): its left and right edges (the left edge and L1), its bottom edge,
 * `base`, and `clear`, the largest right edge of the `[data-badge-clear]`
 * blocks (name, buttons) at its left.
 */
export type BadgeCell = { left: number; right: number; base: number; clear: number };

/**
 * The card's width and right edge in the cell, CSS px: its right edge `inset`
 * inside the cell's, its left `gap` past the clear blocks. Null when less than
 * `minWidth` is left between them.
 */
function fit(cell: BadgeCell) {
  const from = cell.clear + CELL_FIT.gap;
  const to = cell.right - CELL_FIT.inset;
  if (to - from < CELL_FIT.minWidth) return null;
  const full = Math.round(Math.min(CELL_FIT.maxWidth, CELL_FIT.share * (cell.right - cell.left)));
  const width = Math.min(full, Math.floor(to - from));
  return { width, centre: to - width / 2 };
}

/**
 * Desktop placement; `Variant` is kept so a future screen size can add its own
 * branch. `box` is the badge root's size in CSS px, which the world (and a drag)
 * spans. The strap is pinned at the page's top edge (`anchorY` 0) and its
 * segment length, `segLen`, is derived so the card rests `rise` above the
 * cell's baseline (never below `STRAP.minSegLen`). With no `cell` yet, the
 * card hangs at the base size from above the screen on today's strap. When the
 * cell leaves no room, `visible` is false and the size is the base size.
 */
export function layout(_variant: Variant, cell: BadgeCell | null, box: { w: number; h: number }) {
  const card = cell ? fit(cell) : null;
  const visible = !cell || card !== null;
  const scale = card ? card.width / CARD.w : FALLBACK.scale;
  // The strap that puts the card's bottom `rise` above the baseline: from the
  // anchor to the clip, then the card's height less the clip's slot.
  const rope = cell && card ? (cell.base - CELL_FIT.rise) / scale - CARD.h + HOLE.y : 0;
  const segLen = cell && card ? Math.max(STRAP.minSegLen, rope / STRAP.segments) : STRAP.minSegLen;
  const anchorY = cell && card ? 0 : FALLBACK.anchorY;
  const anchorX = (card ? card.centre : box.w / 2) / scale;
  return { scale, w: box.w / scale, h: box.h / scale, anchorX, anchorY, segLen, visible };
}
