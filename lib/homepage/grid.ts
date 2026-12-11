import type { Spot } from "./timeline";

/** The hero's grid as fractions of its width and height. */
export const HERO = {
  cols: [0.303, 0.48, 0.582, 0.745],
  base: 0.455,
  strip: 0.077,
  pad: 0.0125,
  minHeight: 640,
  dockRevealAt: 0.85,
} as const;

/**
 * The matrix's dot pitch: a month a cell across the whole width it is given
 * (L1+pad to the right edge less pad), so it always spans its cell. Mirrored
 * in CSS as --mx-pitch on `.matrix-area` (100cqw is that container's width).
 * Its height follows (ROWS cells); when the stats and the matrix need more
 * than 100dvh leaves, the first screen grows instead of shrinking the dots.
 */
export function matrixPitch(width: number, months: number): number {
  return width / months;
}

/** Canvas actualBoundingBoxLeft/Right measured at `ref` px. */
export type Ink = { left: number; right: number };

/** Size and x so the glyph ink (not its box) spans exactly `from` to `to`. */
export function fitInk(ink: Ink, ref: number, from: number, to: number): { size: number; x: number } {
  const size = (ref * (to - from)) / (ink.left + ink.right);
  return { size, x: from + (ink.left * size) / ref };
}

/** The tag is a third of the wordmark at most, and must fit its cell. */
export function fitTag(
  wordSize: number,
  tagWidthAt100: number,
  from: number,
  to: number,
): { size: number; weight: 300 | 400 } {
  const size = Math.min(Math.round(0.34 * wordSize), Math.floor((100 * (to - from)) / tagWidthAt100));
  return { size, weight: size >= 28 ? 300 : 400 };
}

export type Rect = { x0: number; x1: number; y0: number; y1: number };

const slot = (edges: number[], v: number) => {
  for (let i = 0; i < edges.length - 1; i++) if (v >= edges[i] && v < edges[i + 1]) return i;
  return -1;
};

/**
 * The cell under the point: cols are 6 edges, rows 5. The strip (below
 * rows[3]) is none. Two cells span columns: the contact cell (row 1, L3 to
 * the edge) and the lede (row 2, L1 to L3).
 */
export function cellAt(x: number, y: number, cols: number[], rows: number[]): Rect | null {
  if (y >= rows[3]) return null;
  const ci = slot(cols, x);
  const ri = slot(rows, y);
  if (ci < 0 || ri < 0) return null;
  const lede = ri === 1 && (ci === 1 || ci === 2);
  const contact = ri === 0 && (ci === 3 || ci === 4);
  return {
    x0: cols[lede ? 1 : contact ? 3 : ci],
    x1: cols[lede ? 3 : contact ? 5 : ci + 1],
    y0: rows[ri],
    y1: rows[ri + 1],
  };
}

/** Which stat column the point is over, between the stats row and the matrix. */
export function focusAt(
  x: number,
  y: number,
  g: { cols: number[]; rows: number[]; matrixTop: number },
): Spot | null {
  if (y < g.rows[2] || y > g.matrixTop || x < g.cols[1]) return null;
  if (x < g.cols[2]) return "reach";
  if (x < g.cols[4]) return "ship";
  return "years";
}

/**
 * Which ends of the phone timeline's scroller are reached, `tolerance` px
 * either side (sub-pixel scroll positions never land exactly on an end).
 * Both when there is nothing to scroll.
 */
export function scrollEdges(
  left: number,
  scrollWidth: number,
  clientWidth: number,
  tolerance = 2,
): { atStart: boolean; atEnd: boolean } {
  return { atStart: left <= tolerance, atEnd: left + clientWidth >= scrollWidth - tolerance };
}

/** The tooltip's least distance to the scroller's sides, and its gap from the dot, px. */
const TIP_INSET = 8;

/**
 * Where a tapped dot's tooltip goes, in viewport px: centred above the dot
 * and held `TIP_INSET` inside the scroller's sides (the left one wins when
 * the scroller is narrower than the tooltip), then `TIP_INSET` inside the
 * viewport (`viewW` wide), which wins over the scroller: a tooltip wider
 * than the scroller (up to 100vw - 16px on a 320px phone) stays on screen.
 * Below the dot when there is no room above it in the viewport.
 */
export function tipOver(
  dot: Rect,
  tip: { w: number; h: number },
  box: { x0: number; x1: number },
  viewW: number,
): { left: number; top: number } {
  const centre = (dot.x0 + dot.x1) / 2;
  const inBox = Math.max(box.x0 + TIP_INSET, Math.min(box.x1 - tip.w - TIP_INSET, centre - tip.w / 2));
  const left = Math.max(TIP_INSET, Math.min(viewW - tip.w - TIP_INSET, inBox));
  const above = dot.y0 - tip.h - TIP_INSET;
  return { left, top: above >= TIP_INSET ? above : dot.y1 + TIP_INSET };
}
