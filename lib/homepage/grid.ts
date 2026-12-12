import { ROWS, type Spot } from "./timeline";

/**
 * The first screen on one spine (spec 2026-12-11-intro-two-column): L1, the
 * same line as every section below, then three equal content columns. Rows
 * are fractions of --hero-h (the viewport, floored at `minHeight`), the
 * timeline taking what is left, so the first screen is exactly --hero-h
 * tall and never grows: the strip is always in the first view.
 */
export const HERO = {
  /** L1; the content columns are three equal thirds of the rest. */
  spine: 0.303,
  /** Fractions of --hero-h; the timeline row is 1fr. */
  rows: { mark: 0.3, lede: 0.2, stats: 0.14, strip: 0.0525 },
  /** The stats row's floor, px: at 640px tall 14% is too little for a numeral and its label. */
  statsMin: 120,
  /** --pad: min(1.25vw, 20px). The cap is wired with the 1600px sheet. */
  pad: 0.0125,
  padMax: 20,
  minHeight: 640,
  dockRevealAt: 0.85,
  /** "/ creatives" against the wordmark's size. */
  tagRatio: 0.21,
} as const;

/** The hero's five column edges at a width: 0, L1, two thirds of the rest between, the edge. */
export function heroCols(width: number): number[] {
  const l1 = HERO.spine * width;
  const third = (width - l1) / 3;
  return [0, l1, l1 + third, l1 + 2 * third, width];
}

/** The longest a stat's evidence may run: two lines of 12px mono in a 1024px stat cell (about 205px, 28 characters a line, less wrap slack). */
export const EVIDENCE_MAX_CHARS = 52;

/**
 * The matrix's dot pitch: a month a cell across the width it is given, but
 * never more than fits ROWS cells in the timeline row's height, so the
 * timeline fits its row instead of growing the screen (this reverses the
 * 2026-12-10 rule, under which the first screen grew). On a wide, short
 * screen the height wins and the matrix is narrower than its cell. Mirrored
 * in CSS as --mx-pitch on `.matrix-area` (100cqw and 100cqh are its box).
 */
export function matrixPitch(width: number, height: number, months: number, rows: number = ROWS): number {
  return Math.min(width / months, height / rows);
}

/** Canvas actualBoundingBoxLeft/Right measured at `ref` px. */
export type Ink = { left: number; right: number };

/** Size and x so the glyph ink (not its box) spans exactly `from` to `to`. */
export function fitInk(ink: Ink, ref: number, from: number, to: number): { size: number; x: number } {
  const size = (ref * (to - from)) / (ink.left + ink.right);
  return { size, x: from + (ink.left * size) / ref };
}

/** The px size `Ink` is measured at. */
export const INK_REF = 200;

/**
 * The wordmark's numbers, which app/globals.css (`.home-mark-row`) carries
 * as literals and wordmark.test.ts holds equal to them. `ink` is "offcod8."
 * in DM Sans 600 at -0.045em, measured at `INK_REF` px from the variable
 * font's outlines at wght 600 (722 at opsz 14, 718 at opsz 24: 720 sits
 * within 0.5% of both); `tagWidthAt100` is "/ creatives" in DM Sans italic
 * 400 at 100px, its advance. Nothing re-measures after the font loads, so
 * they must be right (a late re-fit once shrank the mark on load).
 */
const MARK_INK: Ink = { left: -10, right: 730 };
const MARK_TAG_AT_100 = 497.5;
export const MARK = {
  ink: MARK_INK,
  tagWidthAt100: MARK_TAG_AT_100,
  /** Room above the baseline for the ascenders, and the baseline's rise above the row's foot, as shares of the size. */
  ascent: 0.8,
  drop: 0.02,
  /** The word's width per px of size, plus the tag's at `HERO.tagRatio` of it: the divisor of the fit. */
  perPx: (MARK_INK.left + MARK_INK.right) / INK_REF + (MARK_TAG_AT_100 * HERO.tagRatio) / 100,
  /** ascent + drop: the row's height per px of size, and so the line-height of both words. */
  lineHeight: 0.82,
  /**
   * DM Sans's hhea ascent and descent (em; 0.992 and 0.31, which next/font's
   * fallback overrides match). A line box of `lineHeight` puts the baseline
   * (lineHeight - ascent - descent) / 2 + descent = 0.069em above its foot;
   * the row moves down by `lineShift` so it sits `drop` above instead.
   */
  lineShift: 0.049,
} as const;

/**
 * The wordmark and "/ creatives" in one cell, on one baseline: one size so
 * the wordmark's ink, `gap` and the tag (`HERO.tagRatio` of the wordmark,
 * its advance `tagWidthAt100` at 100px) fill `from` to `to`, capped at
 * `maxSize` (the row's height). Space-between: the ink starts at `from` and
 * the tag ends at `to`, so a capped size widens the gap. The tag's size is
 * rounded; when that widens it, the wordmark shrinks to keep the gap whole.
 * The tag is DM Sans 300 from 28px, else 400. This is the reference model:
 * the page does it in CSS (`.home-mark-row`), and wordmark.test.ts holds the
 * two equal.
 */
export function fitMark(
  m: { ink: Ink; tagWidthAt100: number },
  box: { from: number; to: number; gap: number; maxSize: number },
): { word: { size: number; x: number }; tag: { size: number; x: number; weight: 300 | 400 } } {
  const inkPerPx = (m.ink.left + m.ink.right) / INK_REF;
  const perPx = inkPerPx + (m.tagWidthAt100 * HERO.tagRatio) / 100;
  const fitted = Math.min((box.to - box.from - box.gap) / perPx, box.maxSize);
  const tagSize = Math.round(HERO.tagRatio * fitted);
  const tagX = box.to - (m.tagWidthAt100 * tagSize) / 100;
  // A tag rounded up is wider than the fit assumed: shrink the wordmark so
  // its ink still ends `gap` before the tag.
  const size = Math.min(fitted, (tagX - box.gap - box.from) / inkPerPx);
  return {
    word: { size, x: box.from + (m.ink.left * size) / INK_REF },
    tag: { size: tagSize, x: tagX, weight: tagSize >= 28 ? 300 : 400 },
  };
}

export type Rect = { x0: number; x1: number; y0: number; y1: number };

const slot = (edges: number[], v: number) => {
  for (let i = 0; i < edges.length - 1; i++) if (v >= edges[i] && v < edges[i + 1]) return i;
  return -1;
};

/**
 * The cell under the point: cols are 5 edges (heroCols), rows 6. Left of
 * the spine, the identity cell (rows 1 and 2) and the key (rows 3 and 4).
 * Right of it, the wordmark across row 1, the lede (two columns) and the
 * index in row 2, a stat per column in row 3, the timeline across row 4.
 * The strip (from rows[4]) is none.
 */
export function cellAt(x: number, y: number, cols: number[], rows: number[]): Rect | null {
  if (y >= rows[4]) return null;
  const ci = slot(cols, x);
  const ri = slot(rows, y);
  if (ci < 0 || ri < 0) return null;
  const cell = (c0: number, c1: number, r0: number, r1: number): Rect => ({
    x0: cols[c0],
    x1: cols[c1],
    y0: rows[r0],
    y1: rows[r1],
  });
  if (ci === 0) return ri < 2 ? cell(0, 1, 0, 2) : cell(0, 1, 2, 4);
  if (ri === 0) return cell(1, 4, 0, 1);
  if (ri === 1) return ci < 3 ? cell(1, 3, 1, 2) : cell(3, 4, 1, 2);
  if (ri === 2) return cell(ci, ci + 1, 2, 3);
  return cell(1, 4, 3, 4);
}

/** Which stat cell the point is over: the stats row only, a column each. */
export function focusAt(x: number, y: number, g: { cols: number[]; rows: number[] }): Spot | null {
  if (y < g.rows[2] || y >= g.rows[3] || x < g.cols[1] || x >= g.cols[4]) return null;
  if (x < g.cols[2]) return "reach";
  if (x < g.cols[3]) return "ship";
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
