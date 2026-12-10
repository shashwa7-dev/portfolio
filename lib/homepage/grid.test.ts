import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { HERO, MATRIX_MIN_PITCH, cellAt, fitInk, fitTag, focusAt, matrixMinHeight, matrixPitch } from "./grid";
import { ROWS } from "./timeline";

const W = 1440;
const cols = [0, ...HERO.cols.map((f) => Math.round(f * W)), W]; // [0,436,691,838,1073,1440]
const rows = [0, 410, 560, 801, 900];

describe("grid maths", () => {
  it("fits the ink, not the box, between two lines", () => {
    const ink = { left: -4, right: 796 };
    const { size, x } = fitInk(ink, 200, 454, 673);
    expect(x - (ink.left * size) / 200).toBeCloseTo(454);
    expect(x + (ink.right * size) / 200).toBeCloseTo(673);
  });

  it("caps the tag at a third of the wordmark and lightens it only from 28px", () => {
    expect(fitTag(60, 400, 0, 100)).toEqual({ size: 20, weight: 400 });
    expect(fitTag(100, 300, 0, 300)).toEqual({ size: 34, weight: 300 });
    expect(fitTag(100, 300, 0, 60).size).toBe(20); // the cell wins when narrow
    expect(fitTag(100, 300, 0, 82)).toEqual({ size: 27, weight: 400 });
    expect(fitTag(100, 300, 0, 84)).toEqual({ size: 28, weight: 300 });
  });

  it("snaps the highlight to the cell under the pointer, the lede cell as one", () => {
    expect(cellAt(100, 100, cols, rows)).toEqual({ x0: 0, x1: 436, y0: 0, y1: 410 });
    expect(cellAt(500, 450, cols, rows)).toEqual({ x0: 436, x1: 838, y0: 410, y1: 560 });
    expect(cellAt(750, 450, cols, rows)).toEqual({ x0: 436, x1: 838, y0: 410, y1: 560 });
    expect(cellAt(900, 450, cols, rows)).toEqual({ x0: 838, x1: 1073, y0: 410, y1: 560 });
    expect(cellAt(500, 850, cols, rows)).toBeNull(); // the strip
  });

  it("merges the lede cell in its own row only", () => {
    expect(cellAt(500, 100, cols, rows)).toEqual({ x0: 436, x1: 691, y0: 0, y1: 410 });
    expect(cellAt(500, 600, cols, rows)).toEqual({ x0: 436, x1: 691, y0: 560, y1: 801 });
  });

  it("treats edges as belonging to the cell they start", () => {
    expect(cellAt(500, rows[3], cols, rows)).toBeNull();
    expect(cellAt(cols[1], 100, cols, rows)).toEqual({ x0: 436, x1: 691, y0: 0, y1: 410 });
  });

  it("picks the stat under the pointer above the matrix", () => {
    const g = { cols, rows, matrixTop: 700 };
    expect(focusAt(500, 600, g)).toBe("reach");
    expect(focusAt(800, 600, g)).toBe("ship");
    expect(focusAt(1200, 600, g)).toBe("years");
    expect(focusAt(300, 600, g)).toBeNull();
    expect(focusAt(500, 500, g)).toBeNull();
    expect(focusAt(500, 750, g)).toBeNull();
    expect(focusAt(500, rows[2], g)).toBe("reach");
    expect(focusAt(500, g.matrixTop, g)).toBe("reach");
    expect(focusAt(cols[1], 600, g)).toBe("reach");
  });

  it("keeps the CSS grid on the same fractions", () => {
    const css = readFileSync("app/globals.css", "utf8");
    const edges = [0, ...HERO.cols, 1];
    const pct = (n: number) => `${Math.round(n * 1000) / 10}%`;
    const columns = edges.slice(1).map((e, i) => pct(e - edges[i])).join(" ");
    expect(columns).toBe("30.3% 17.7% 10.2% 16.3% 25.5%");
    expect(css).toContain(`grid-template-columns: ${columns};`);
    // Base and the strip from the viewport (with its floor), never from a grown hero.
    expect(css).toContain(`--hero-h: max(100dvh, ${HERO.minHeight}px);`);
    expect(css).toContain(
      `grid-template-rows: calc(var(--hero-h) * ${HERO.base}) auto minmax(0, 1fr) calc(var(--hero-h) * ${HERO.strip});`,
    );
    expect(css).toContain(`--pad: ${HERO.pad * 100}vw;`);
    // The key, inside the matrix's container: 100% is the stats cell (L1 to the edge).
    expect(css).toContain(`width: calc(100% * ${HERO.cols[0]} / ${(1 - HERO.cols[0]).toFixed(3)} - 2 * var(--pad));`);
  });

  it("fits the matrix to the room, never under the floor unless the width is", () => {
    expect(MATRIX_MIN_PITCH).toBe(9);
    // Tall: width-bound, 720 / 60.
    expect(matrixPitch(720, 200, 60)).toBe(12);
    // Height-bound above the floor: 80 / 8.
    expect(matrixPitch(720, 80, 60)).toBe(10);
    // Short: the floor, and the screen grows to fit it.
    expect(matrixPitch(720, 0, 60)).toBe(9);
    // Wide but short with a narrow matrix: the width's pitch, under the floor.
    expect(matrixPitch(480, 0, 60)).toBe(8);
    expect(matrixPitch(480, 200, 60)).toBe(8);
  });

  it("gives 1280x690 a 9px pitch, within its cell", () => {
    const W = 1280;
    const width = (1 - HERO.cols[0] - 2 * HERO.pad) * W; // 860.16: L1+pad to the edge less pad
    const room = 27.4; // what the stats leave at 100dvh (see the checkpoint B report)
    const pitch = matrixPitch(width, room, 60);
    expect(pitch).toBe(9);
    expect(60 * pitch).toBeLessThanOrEqual(width);
    // The area reserves 8 rows at the floor, so the hero grows to hold them.
    expect(matrixMinHeight(width, 60)).toBe(72);
    expect(ROWS * matrixPitch(width, matrixMinHeight(width, 60), 60)).toBeLessThanOrEqual(matrixMinHeight(width, 60));
  });

  it("never draws the matrix taller than its room or wider than its cell", () => {
    for (const [w, h] of [[967.7, 107.7], [987.8, 75.2], [860.2, 27.4], [1290.2, 153], [688.1, 78.9], [480, 0]]) {
      const room = Math.max(h, matrixMinHeight(w, 60));
      expect(ROWS * matrixPitch(w, room, 60)).toBeLessThanOrEqual(room + 1e-9);
      expect(60 * matrixPitch(w, room, 60)).toBeLessThanOrEqual(w + 1e-9);
    }
  });

  it("keeps the CSS pitch and the room on the same formulas, and clips without scrolling", () => {
    const css = readFileSync("app/globals.css", "utf8");
    expect(css).toContain(`--mx-pitch: min(100cqw / var(--months), max(${MATRIX_MIN_PITCH}px, 100cqh / ${ROWS}));`);
    const mxW = `${Math.round((1 - HERO.cols[0]) * 1000) / 10}vw - 2 * var(--pad)`;
    expect(css).toContain(`min-height: calc(${ROWS} * min(${MATRIX_MIN_PITCH}px, (${mxW}) / var(--months)));`);
    // Grows past the fold when it must; clipped, never a scroll container.
    expect(css).toMatch(/\.home-hero \{[^}]*min-height: var\(--hero-h\);[^}]*overflow: clip;/);
    expect(css).not.toMatch(/\.home-hero \{[^}]*\bheight: 100dvh;/);
  });
});
