import { CANVAS, TEXT, linesHeight, textLines, textWidth, wrap, type Layout, type Mark, type Variant } from "./marks";
import { atMostOneAccent, flag, number, optionalText, plural, text } from "./parse";

export type Bar = { label: string; value: number; accent: boolean };
export type BarsData = { unit?: string; bars: Bar[] };

/** `maxUnit` leaves the narrow canvas room for a bar beside the widest value. */
export const BARS_LIMITS = { min: 2, max: 8, maxUnit: 12 } as const;

export function parseBars(title: string, unit: unknown, raw: Record<string, unknown>[]): BarsData {
  const where = `Bars "${title}"`;
  if (raw.length < BARS_LIMITS.min || raw.length > BARS_LIMITS.max) {
    throw new Error(`${where}: needs ${BARS_LIMITS.min} to ${BARS_LIMITS.max} bars, has ${raw.length}`);
  }
  const bars = raw.map((props, i) => {
    const at = `${where}, bar ${i + 1}`;
    const value = number(props, "value", at);
    if (value < 0) throw new Error(`${at}: value must be 0 or more`);
    return { label: text(props, "label", at), value, accent: flag(props, "accent") };
  });
  atMostOneAccent(bars.map((b) => b.accent), where);
  const u = optionalText({ unit }, "unit", where);
  if (u && u.length > BARS_LIMITS.maxUnit) throw new Error(`${where}: unit="${u}" is longer than ${BARS_LIMITS.maxUnit} characters`);
  return { unit: u, bars };
}

const EDGE = 0.5;
const THICK = 14; // bar thickness: a thin mark
const ROW_GAP = 12;
const LEAD = 18;

export function valueText(value: number, unit?: string): string {
  return `${value.toLocaleString("en-US")}${unit ? ` ${unit}` : ""}`;
}

/**
 * Horizontal bars from one baseline, each with its value at its end (text in
 * the text inks, the accent on the mark only). Wide: labels in a column on the
 * left. Narrow: each label above its bar.
 */
export function layoutBars({ unit, bars }: BarsData, variant: Variant): Layout {
  const { width } = CANVAS[variant];
  const values = bars.map((b) => valueText(b.value, unit));
  const valueRoom = Math.max(...values.map((v) => textWidth(v, TEXT.label))) + 8;
  const max = Math.max(...bars.map((b) => b.value));
  const marks: Mark[] = [];

  const labelCol =
    variant === "wide" ? Math.min(Math.max(...bars.map((b) => textWidth(b.label, TEXT.body))), width * 0.4) : 0;
  const x0 = variant === "wide" ? labelCol + 12 : EDGE;
  const track = width - x0 - valueRoom;
  const length = (v: number) => (max > 0 ? (v / max) * track : 0);

  let y = EDGE;
  bars.forEach((bar, i) => {
    const lines = wrap(bar.label, variant === "wide" ? labelCol : width, TEXT.body);
    const labelH = linesHeight(lines.length, TEXT.body, LEAD);
    let barY: number;
    if (variant === "wide") {
      const rowH = Math.max(labelH, THICK);
      barY = y + (rowH - THICK) / 2;
      const firstBaseline = y + (rowH - labelH) / 2 + TEXT.body * 0.8;
      marks.push(...textLines(lines, { x: labelCol, y: firstBaseline, size: TEXT.body, tone: "ink", anchor: "end", order: i, leading: LEAD }));
      y += rowH + ROW_GAP;
    } else {
      marks.push(...textLines(lines, { x: 0, y: y + TEXT.body * 0.8, size: TEXT.body, tone: "ink", order: i, leading: LEAD }));
      barY = y + labelH + 6;
      y = barY + THICK + ROW_GAP + 4;
    }
    const w = length(bar.value);
    marks.push({ type: "rect", x: x0, y: barY, w, h: THICK, fill: bar.accent ? "accentBar" : "bar", order: i });
    marks.push({ type: "text", x: x0 + w + 6, y: barY + THICK / 2 + TEXT.label * 0.35, text: values[i], size: TEXT.label, tone: "ink", anchor: "start", order: i });
  });

  return { width, height: Math.ceil(y - ROW_GAP + EDGE), marks };
}

/** The card's count: "2 bars". */
export function barsCount(d: BarsData): string {
  return plural(d.bars.length, "bar");
}
