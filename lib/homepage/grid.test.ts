import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { HERO, cellAt, fitInk, fitTag, focusAt, matrixPitch } from "./grid";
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
    expect(css).toContain(`grid-template-rows: ${pct(HERO.base)} auto minmax(0, 1fr) ${pct(HERO.strip)};`);
    expect(css).toContain(`--pad: ${HERO.pad * 100}vw;`);
    // The key, inside the matrix's container: 100% is the stats cell (L1 to the edge).
    expect(css).toContain(`width: calc(100% * ${HERO.cols[0]} / ${(1 - HERO.cols[0]).toFixed(3)} - 2 * var(--pad));`);
    expect(css).toContain(`min-height: ${HERO.minHeight}px;`);
  });

  it("fits the matrix to the smaller of its width and its height", () => {
    // Width-bound: 720 x 200 over 60 months is 12 a cell, under 200 / 8.
    expect(matrixPitch(720, 200, 60)).toBe(12);
    // Height-bound: the same width with 80px to spare is 10 a cell.
    expect(matrixPitch(720, 80, 60)).toBe(10);
    expect(matrixPitch(720, 0, 60)).toBe(0);
    // 8 rows tall at that pitch never overflows the room.
    for (const [w, h] of [[967.7, 107.7], [987.8, 75.2], [860.2, 27.4]]) {
      expect(ROWS * matrixPitch(w, h, 60)).toBeLessThanOrEqual(h);
      expect(60 * matrixPitch(w, h, 60)).toBeLessThanOrEqual(w);
    }
  });

  it("keeps the first screen to the viewport and the CSS pitch on the same formula", () => {
    const css = readFileSync("app/globals.css", "utf8");
    expect(css).toContain(`--mx-pitch: min(100cqw / var(--months), 100cqh / ${ROWS});`);
    // Clipped, never a scroll container: focusing a clipped control must not scroll it.
    expect(css).toMatch(/\.home-hero \{[^}]*height: 100dvh;[^}]*overflow: clip;/);
  });
});
