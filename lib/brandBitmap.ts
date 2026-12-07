/**
 * The dot mark on the starter pack badge's strip: public/brand-mark.png sampled
 * onto a 31x31 grid ("#" lit, "." unlit, " " no dot, which rounds the panel's corners). Re-sample if the mark changes.
 */
const ROWS = [
  "   .........................   ",
  "  ..........................#  ",
  " ..........................### ",
  "..........................###..",
  "...................#####.###...",
  "..................#########....",
  ".................###...###.....",
  ".................##...#####....",
  "................###..###.##....",
  "................##..###..##....",
  "................######...##....",
  ".......#####.....####...###....",
  "......######.....####..###.....",
  ".....###........#########......",
  "....###........###..####.......",
  "...###........###..............",
  "...##........###...............",
  "...##.......###................",
  "...##......###.................",
  "..###.....###......#...........",
  "...##....###......###..........",
  "...##...###.......##...........",
  "...##..###........##...........",
  "....#####........###...........",
  "....####........###............",
  "....####.......####............",
  "...########..#####.............",
  "..###..#########...............",
  " ###......###................. ",
  "  #..........................  ",
  "   .........................   ",
];

export const BRAND_SIZE = ROWS.length;

/** One SVG path holding every dot of a kind, as zero-length round-capped strokes. */
export function dotsPath(kind: "#" | ".") {
  let d = "";
  ROWS.forEach((row, r) => {
    [...row].forEach((ch, c) => {
      if (ch === kind) d += `M${c + 0.5} ${r + 0.5}h0`;
    });
  });
  return d;
}

/** A CSS mask (a `url(...)`) of the lit dots only: the etched part of the mark. */
export function markMaskUrl() {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${BRAND_SIZE} ${BRAND_SIZE}'><path d='${dotsPath("#")}' stroke='black' stroke-width='.95' stroke-linecap='round'/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}
