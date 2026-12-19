import { CANVAS, MIN_TEXT_PX, textWidth, type Layout, type Variant } from "./marks";

/**
 * Everything wrong with a layout, as sentences; empty when it is fine. Every
 * figure kind's tests assert this is empty, for both variants.
 *
 * - every coordinate is a finite number;
 * - every text is at least `MIN_TEXT_PX` at the canvas's smallest render;
 * - every text stays inside the canvas width, every mark inside its height.
 */
export function layoutProblems(layout: Layout, variant: Variant): string[] {
  const problems: string[] = [];
  const { width, minRender } = CANVAS[variant];
  const scale = minRender / width;
  const tol = 0.5;

  if (layout.width !== width) problems.push(`canvas is ${layout.width} wide, not ${width}`);
  if (!Number.isFinite(layout.height) || layout.height <= 0) problems.push(`canvas height ${layout.height}`);

  layout.marks.forEach((mark, i) => {
    const where = `mark ${i} (${mark.type}${mark.type === "text" ? ` "${mark.text}"` : ""})`;
    const numbers = Object.entries(mark).filter(([, v]) => typeof v === "number") as [string, number][];
    for (const [key, value] of numbers) {
      if (!Number.isFinite(value)) problems.push(`${where}: ${key} is ${value}`);
    }

    let ys: number[] = [];
    if (mark.type === "line") ys = [mark.y1, mark.y2];
    if (mark.type === "head") ys = [mark.y];
    if (mark.type === "rect") ys = [mark.y, mark.y + mark.h];
    if (mark.type === "text") {
      ys = [mark.y - mark.size * 0.8, mark.y + mark.size * 0.25];
      const px = mark.size * scale;
      if (px < MIN_TEXT_PX) problems.push(`${where}: ${px.toFixed(1)}px at its smallest`);
      const w = textWidth(mark.text, mark.size);
      const left = mark.anchor === "start" ? mark.x : mark.anchor === "middle" ? mark.x - w / 2 : mark.x - w;
      if (left < -tol || left + w > width + tol) problems.push(`${where}: runs from ${left.toFixed(1)} to ${(left + w).toFixed(1)}`);
    }
    if (mark.type === "rect" && (mark.x < -tol || mark.x + mark.w > width + tol || mark.w < 0 || mark.h < 0)) {
      problems.push(`${where}: outside the canvas`);
    }
    if (mark.type === "line" && [mark.x1, mark.x2].some((x) => x < -tol || x > width + tol)) {
      problems.push(`${where}: outside the canvas`);
    }
    if (ys.some((y) => y < -tol || y > layout.height + tol)) problems.push(`${where}: outside the canvas height`);
  });

  return problems;
}
