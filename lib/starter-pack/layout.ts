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
/** The window right of the strip, card units from the badge's top left: the rest of the card. The social links sit in its top-right corner. */
export const WINDOW = { x: CARD.strip, y: 0, w: CARD.w - CARD.strip, h: CARD.h } as const;
/**
 * The photo's box, card units from the badge's top left. The photo is a man
 * holding a hand-written "No plan B" sign up to his chest (735 x 1029), with
 * 100 px of its own left edge mirrored on, so the design is 835 x 1029 (the
 * shipped file, public/starter-pack/mascot.webp, is that downscaled to
 * 560 x 690, the same proportions; fractions below are of the original). It covers
 * the card's height exactly (368 units, so 298.6 wide), flush left and top,
 * which puts the original left edge at about 36 units, under the frosted strip
 * (the mirrored band is all under it). His face (about 0.47 across the
 * original, 0.20 down) lands at about (159, 74): in the window's upper part.
 * The sign's lettering (0.136 to 0.784 across the original, 0.491 to 0.878
 * down) spans about x 71 to 242 and y 181 to 323: wholly in the window with 6
 * units to spare, and below the social chips (lowest edge at y 160). The sharp
 * photo and the strip's frosted copy both use this box, so they line up by
 * construction.
 */
export const FIGURE_EXTENSION = 100;
const FIGURE_H = 368;
const FIGURE_W = (FIGURE_H * 835) / 1029;
export const FIGURE = { x: 0, w: FIGURE_W, h: FIGURE_H } as const;
/** The centre of the clip's slot, card units from the badge's top left. */
export const HOLE = { x: CARD.w / 2, y: 17 } as const;

/**
 * How far the card reaches sideways past its rest edges in the breeze, card
 * units, by the strap's segment length: the measured furthest any corner goes
 * (the card tilts as it swings, so the corners go further than its centre),
 * stepping the real physics from a hang at rest and sampling 5 s to 120 s,
 * rounded up. The sway is lopsided about rest, so this is the worse side.
 * `reachAt` interpolates it. A lanyard test re-measures every row, so a retune
 * of the breeze or the strap fails there. A drag or a throw may go further.
 */
export const REACH: readonly (readonly [segLen: number, reach: number])[] = [
  [22, 75],
  [24, 61],
  [26, 50],
  [28, 40],
  [30, 31.5],
  [33, 30],
  [35, 30],
  [40, 30],
  [45, 29.5],
  [50, 29.5],
  [55, 28],
  [60, 26],
  [70, 21],
  [80, 17],
  [100, 13],
  [120, 11.5],
];

export function reachAt(segLen: number): number {
  if (segLen <= REACH[0][0]) return REACH[0][1];
  for (let i = 1; i < REACH.length; i++) {
    const [s1, r1] = REACH[i];
    if (segLen <= s1) {
      const [s0, r0] = REACH[i - 1];
      return r0 + ((r1 - r0) * (segLen - s0)) / (s1 - s0);
    }
  }
  return REACH[REACH.length - 1][1];
}

/**
 * The badge cell's placement, CSS px. The card is 60% of the cell's width, at
 * most `maxWidth`, and rests `rise` above the baseline. Its swing (`reachAt`
 * its own strap, at the card's own scale, corners included) never crosses
 * `gap` from the name block and buttons or `inset` from the cell's right
 * edge: the card shrinks to fit between them, and is hidden when less than
 * `minWidth` would be left.
 */
export const CELL_FIT = { share: 0.6, maxWidth: 180, rise: 36, gap: 8, inset: 8, minWidth: 64 } as const;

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
 * The strap's segment length that puts the card's bottom `rise` above the
 * cell's baseline at `scale`: from the anchor to the clip, then the card's
 * height less the clip's slot, over the segments (never below `minSegLen`).
 */
function strapSegLen(base: number, scale: number): number {
  const rope = (base - CELL_FIT.rise) / scale - CARD.h + HOLE.y;
  return Math.max(STRAP.minSegLen, rope / STRAP.segments);
}

/**
 * The card's width and centre in the cell, CSS px. The span between `gap` past
 * the clear blocks and `inset` inside the cell's right edge holds the card and
 * its reach on both sides, so the width is the largest `w` (up to `full`) with
 * `w + 2 * reach * w / CARD.w` inside it. The reach depends on the strap, and
 * the strap on the width (a bigger card hangs on a shorter strap), so the
 * widths are tried from the largest down. The card rests with its right edge
 * one reach inside the span's right end (centred in the span when the reach is
 * what limits it). Null when less than `minWidth` fits.
 */
function fit(cell: BadgeCell) {
  const from = cell.clear + CELL_FIT.gap;
  const to = cell.right - CELL_FIT.inset;
  const full = Math.floor(Math.min(CELL_FIT.maxWidth, CELL_FIT.share * (cell.right - cell.left)));
  for (let width = full; width >= CELL_FIT.minWidth; width--) {
    const scale = width / CARD.w;
    const reach = reachAt(strapSegLen(cell.base, scale)) * scale;
    if (width + 2 * reach <= to - from) return { width, centre: to - reach - width / 2 };
  }
  return null;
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
  const segLen = cell && card ? strapSegLen(cell.base, scale) : STRAP.minSegLen;
  const anchorY = cell && card ? 0 : FALLBACK.anchorY;
  const anchorX = (card ? card.centre : box.w / 2) / scale;
  return { scale, w: box.w / scale, h: box.h / scale, anchorX, anchorY, segLen, visible };
}
