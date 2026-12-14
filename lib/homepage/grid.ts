/**
 * The first screen on one spine (spec 2026-12-11-intro-two-column): L1, the
 * same line as every section below, then three equal content columns. Rows
 * are fractions of --hero-h (the viewport, floored at `minHeight`), the
 * timeline and stats sharing the remaining space, so the first screen is exactly --hero-h
 * tall and never grows: the strip is always in the first view.
 */
export const HERO = {
  /** L1; the content columns are three equal thirds of the rest. */
  spine: 0.303,
  /** Mark, lede and strip use height fractions. The other two rows share the rest. */
  rows: { mark: 0.3, lede: 0.2, timelineFr: 1, statsFr: 1.14, strip: 0.0525 },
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
