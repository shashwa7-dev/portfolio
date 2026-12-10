import { ROWS, type Spot } from "./timeline";

/** The hero's grid as fractions of its width and height. */
export const HERO = {
  cols: [0.303, 0.48, 0.582, 0.745],
  base: 0.455,
  strip: 0.077,
  pad: 0.0125,
  minHeight: 640,
  dockRevealAt: 0.85,
} as const;

/** The least dot pitch, px: below it the matrix stops reading as dots. */
export const MATRIX_MIN_PITCH = 9;

/**
 * The matrix's dot pitch: what the room under the stats allows (its height
 * over ROWS), never under MATRIX_MIN_PITCH, and never wider than its cell
 * (a month a cell across `width`), which wins even under the floor. Mirrored
 * in CSS as --mx-pitch on `.matrix-area` (cqw and cqh are that container's
 * width and height). On a tall screen the room is what 100dvh leaves, so the
 * matrix fills it and its bottom row touches the strip.
 */
export function matrixPitch(width: number, height: number, months: number): number {
  return Math.min(width / months, Math.max(MATRIX_MIN_PITCH, height / ROWS));
}

/**
 * The least room the matrix area keeps: ROWS rows at the floor (or at the
 * width's pitch, if that is smaller). Mirrored as `.matrix-area`'s
 * min-height; on a short screen it is what grows the first screen past
 * 100dvh.
 */
export function matrixMinHeight(width: number, months: number): number {
  return ROWS * Math.min(MATRIX_MIN_PITCH, width / months);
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

/** The cell under the point: cols are 6 edges, rows 5. The strip (below rows[3]) is none. */
export function cellAt(x: number, y: number, cols: number[], rows: number[]): Rect | null {
  if (y >= rows[3]) return null;
  const ci = slot(cols, x);
  const ri = slot(rows, y);
  if (ci < 0 || ri < 0) return null;
  const merged = ri === 1 && (ci === 1 || ci === 2);
  return {
    x0: cols[merged ? 1 : ci],
    x1: cols[merged ? 3 : ci + 1],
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
