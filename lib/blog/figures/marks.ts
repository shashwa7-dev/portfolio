/**
 * The blog figures' drawing vocabulary (spec 2026-12-18-blog-kit-design.md, 3).
 *
 * A figure kind (Flow, Sequence, Grid, Bars) is a pure function from its data
 * to a `Layout`: a canvas size and a list of marks. `FigureSvg` is the one
 * renderer, so every kind shares its paint and its draw-in.
 */

export type Variant = "wide" | "narrow";

/**
 * Canvas widths in SVG units, and the smallest width each is drawn at.
 *
 * wide: shown from `sm`. The post measure is 704px less the gutter (32px a
 * side) less the card's `sm:px-6` (24px a side), 592px at most; at a 640px
 * screen the gutter is 3vw (19.2px) a side, and `.fig-shell` takes its 1px
 * border and `sm:p-1` (4px) a side, so 640 - 38.4 - 48 - 10 = 543px.
 * narrow: below `sm`. A 320px phone less the 18px gutter and the card's
 * `px-2` (8px) a side is 268px, less the shell's border and `p-0.5` (2px) a
 * side, 262px; `.fig-narrow` caps it at 400px.
 */
export const CANVAS: Record<Variant, { width: number; minRender: number }> = {
  wide: { width: 592, minRender: 543 },
  narrow: { width: 268, minRender: 262 },
};

/** Text sizes in canvas units: small labels and numbers, and the words themselves. */
export const TEXT = { label: 12, body: 13 } as const;

/** The smallest text, in CSS pixels, a figure may show at its smallest. */
export const MIN_TEXT_PX = 11;

/** IBM Plex Mono's advance: every glyph is 600/1000 of an em. */
const ADVANCE = 0.6;

export type Tone = "ink" | "soft" | "label" | "faint" | "accent";
export type Fill = "box" | "accentBox" | "bar" | "accentBar" | "cell" | "accentCell";
export type Anchor = "start" | "middle" | "end";

export type Mark =
  | { type: "line"; x1: number; y1: number; x2: number; y2: number; tone: Tone; dashed?: boolean; order: number }
  /** An arrowhead, its tip at x,y, pointing along `angle` (degrees, 0 is right). */
  | { type: "head"; x: number; y: number; angle: number; tone: Tone; order: number }
  | { type: "rect"; x: number; y: number; w: number; h: number; fill: Fill; order: number }
  /** `y` is the text's baseline. */
  | { type: "text"; x: number; y: number; text: string; size: number; tone: Tone; anchor: Anchor; order: number };

export type Layout = { width: number; height: number; marks: Mark[] };

/** How wide a line of Plex Mono is, in the units of `size`. */
export function textWidth(text: string, size: number): number {
  return text.length * ADVANCE * size;
}

/** How many characters fit in `maxWidth` at `size` (at least one). */
export function charsFor(maxWidth: number, size: number): number {
  // The epsilon keeps 9 x 0.6 x 13 / 7.8 from flooring to 8.
  return Math.max(1, Math.floor(maxWidth / (ADVANCE * size) + 1e-9));
}

/**
 * Greedy word wrap for a monospace face. A word longer than a whole line
 * (a path, a URL) is cut into line-sized pieces rather than left to overflow.
 */
export function wrap(text: string, maxWidth: number, size: number): string[] {
  const max = charsFor(maxWidth, size);
  const lines: string[] = [];
  let line = "";
  for (const word of text.trim().split(/\s+/).filter(Boolean)) {
    let rest = word;
    while (rest.length > max) {
      if (line) {
        lines.push(line);
        line = "";
      }
      lines.push(rest.slice(0, max));
      rest = rest.slice(max);
    }
    if (!rest) continue;
    if (!line) line = rest;
    else if (line.length + 1 + rest.length <= max) line += ` ${rest}`;
    else {
      lines.push(line);
      line = rest;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/** The length of an arrowhead along its line. */
export const HEAD = 6;

/** A line from x1,y1 to x2,y2 with a head at the far end. */
export function arrow(x1: number, y1: number, x2: number, y2: number, tone: Tone, order: number, dashed = false): Mark[] {
  const angle = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
  return [
    { type: "line", x1, y1, x2, y2, tone, dashed, order },
    { type: "head", x: x2, y: y2, angle, tone, order },
  ];
}

/** Lines of text, one baseline `leading` below the last, starting at `y`. */
export function textLines(
  lines: string[],
  at: { x: number; y: number; size: number; tone: Tone; anchor?: Anchor; order: number; leading?: number }
): Mark[] {
  const leading = at.leading ?? Math.round(at.size * 1.4);
  return lines.map((text, i) => ({
    type: "text",
    x: at.x,
    y: at.y + i * leading,
    text,
    size: at.size,
    tone: at.tone,
    anchor: at.anchor ?? "start",
    order: at.order,
  }));
}

/** The height a block of `count` lines takes, from its first baseline's top to its last baseline. */
export function linesHeight(count: number, size: number, leading = Math.round(size * 1.4)): number {
  return count === 0 ? 0 : size + (count - 1) * leading;
}
