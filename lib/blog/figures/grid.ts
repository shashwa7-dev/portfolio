import { CANVAS, TEXT, textLines, textWidth, wrap, type Layout, type Mark, type Variant } from "./marks";
import { number, optionalText, plural } from "./parse";

/** One square per unit; the first `highlight` of them are the accent. */
export type GridData = { total: number; highlight: number; label?: string };

export const GRID_LIMITS = { maxTotal: 200, wideCols: 25, narrowCols: 10, maxCell: 24 } as const;

export function parseGrid(title: string, raw: Record<string, unknown>): GridData {
  const where = `Grid "${title}"`;
  const total = number(raw, "total", where);
  if (!Number.isInteger(total) || total < 1 || total > GRID_LIMITS.maxTotal) {
    throw new Error(`${where}: total must be a whole number from 1 to ${GRID_LIMITS.maxTotal}`);
  }
  const highlight = raw.highlight === undefined ? 0 : number(raw, "highlight", where);
  if (!Number.isInteger(highlight) || highlight < 0 || highlight > total) {
    throw new Error(`${where}: highlight must be a whole number from 0 to total (${total})`);
  }
  return { total, highlight, label: optionalText(raw, "label", where) };
}

const EDGE = 0.5;
const HEAD_GAP = 12;

export function layoutGrid({ total, highlight, label }: GridData, variant: Variant): Layout {
  const { width } = CANVAS[variant];
  const cols = Math.min(total, variant === "wide" ? GRID_LIMITS.wideCols : GRID_LIMITS.narrowCols);
  // The gap between cells is a fifth of a cell.
  const cell = Math.min(GRID_LIMITS.maxCell, width / (cols + (cols - 1) / 5));
  const gap = cell / 5;
  const marks: Mark[] = [];

  // The count, then the label: on the same line when it fits, wrapped below it when not.
  // With nothing highlighted the count is just the total, not "0 of 48".
  const count = highlight ? `${highlight} of ${total}` : String(total);
  marks.push({ type: "text", x: 0, y: TEXT.body * 0.8, text: count, size: TEXT.body, tone: "ink", anchor: "start", order: 0 });
  let headBottom = TEXT.body;
  if (label) {
    const after = textWidth(count, TEXT.body) + 8;
    const sameLine = after + textWidth(label, TEXT.label) <= width;
    const lines = sameLine ? [label] : wrap(label, width, TEXT.label);
    const y = sameLine ? TEXT.body * 0.8 : TEXT.body + 6 + TEXT.label * 0.8;
    marks.push(...textLines(lines, { x: sameLine ? after : 0, y, size: TEXT.label, tone: "soft", order: 0, leading: 17 }));
    if (!sameLine) headBottom = TEXT.body + 6 + TEXT.label + (lines.length - 1) * 17;
  }

  const top = headBottom + HEAD_GAP;
  for (let i = 0; i < total; i++) {
    const row = Math.floor(i / cols);
    marks.push({
      type: "rect",
      x: (i % cols) * (cell + gap),
      y: top + row * (cell + gap),
      w: cell,
      h: cell,
      fill: i < highlight ? "accentCell" : "cell",
      order: row + 1,
    });
  }
  const rows = Math.ceil(total / cols);
  return { width, height: Math.ceil(top + rows * cell + (rows - 1) * gap + EDGE), marks };
}

/** The card's count: "12 of 48 sends", or "30 squares" with nothing highlighted. */
export function gridCount(d: GridData): string {
  const unit = d.label ?? "squares";
  return d.highlight > 0 ? `${d.highlight} of ${d.total} ${unit}` : plural(d.total, unit, unit);
}
