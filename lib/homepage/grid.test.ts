import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { HERO, cellAt, fitInk, fitTag, focusAt, matrixPitch, scrollEdges, tipOver } from "./grid";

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

  it("merges the contact cell, L3 to the edge, in the first row only", () => {
    const contact = { x0: 838, x1: 1440, y0: 0, y1: 410 };
    expect(cellAt(900, 100, cols, rows)).toEqual(contact); // the old badge column
    expect(cellAt(1200, 100, cols, rows)).toEqual(contact); // the old contact column
    expect(cellAt(cols[3], 100, cols, rows)).toEqual(contact);
    // Row 2 keeps gap-mid and the index apart.
    expect(cellAt(900, 450, cols, rows)).toEqual({ x0: 838, x1: 1073, y0: 410, y1: 560 });
    expect(cellAt(1200, 450, cols, rows)).toEqual({ x0: 1073, x1: 1440, y0: 410, y1: 560 });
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

  it("tells which ends of the phone timeline are reached, within 2px", () => {
    expect(scrollEdges(0, 600, 300)).toEqual({ atStart: true, atEnd: false });
    expect(scrollEdges(2, 600, 300)).toEqual({ atStart: true, atEnd: false });
    expect(scrollEdges(3, 600, 300)).toEqual({ atStart: false, atEnd: false });
    expect(scrollEdges(298, 600, 300)).toEqual({ atStart: false, atEnd: true });
    expect(scrollEdges(297, 600, 300)).toEqual({ atStart: false, atEnd: false });
    expect(scrollEdges(0, 300, 300)).toEqual({ atStart: true, atEnd: true }); // nothing to scroll
  });

  it("puts a tapped dot's tooltip above it, inside the scroller", () => {
    const box = { x0: 20, x1: 370 };
    const tip = { w: 160, h: 50 };
    const dot = (x: number, y: number) => ({ x0: x - 2, x1: x + 2, y0: y - 2, y1: y + 2 });
    expect(tipOver(dot(200, 300), tip, box, 1000)).toEqual({ left: 120, top: 240 });
    expect(tipOver(dot(30, 300), tip, box, 1000).left).toBe(28); // held off the left edge
    expect(tipOver(dot(360, 300), tip, box, 1000).left).toBe(202); // and the right
    expect(tipOver(dot(200, 40), tip, box, 1000).top).toBe(50); // below when there is no room above
    // Never off the left edge, even in a scroller narrower than the tooltip.
    expect(tipOver(dot(60, 300), { w: 400, h: 50 }, box, 1000).left).toBe(28);
  });

  it("keeps a tapped dot's tooltip inside the viewport on both edges", () => {
    // A 320px phone: the scroller runs between the margin lines (17 to 303)
    // and the tooltip can be 100vw - 16px wide.
    const box = { x0: 17, x1: 303 };
    const tip = { w: 304, h: 50 };
    const dot = (x: number) => ({ x0: x - 2, x1: x + 2, y0: 298, y1: 302 });
    for (const x of [20, 160, 300]) {
      const { left } = tipOver(dot(x), tip, box, 320);
      expect(left).toBeGreaterThanOrEqual(8);
      expect(left + tip.w).toBeLessThanOrEqual(312);
    }
    // A narrower tooltip still keeps to the scroller first.
    expect(tipOver(dot(20), { w: 160, h: 50 }, box, 320).left).toBe(25);
    expect(tipOver(dot(300), { w: 160, h: 50 }, box, 320).left).toBe(135);
  });

  it("keeps the CSS grid on the same fractions", () => {
    const css = readFileSync("app/globals.css", "utf8");
    const edges = [0, ...HERO.cols, 1];
    const pct = (n: number) => `${Math.round(n * 1000) / 10}%`;
    const columns = edges.slice(1).map((e, i) => pct(e - edges[i])).join(" ");
    expect(columns).toBe("30.3% 17.7% 10.2% 16.3% 25.5%");
    expect(css).toContain(`grid-template-columns: ${columns};`);
    // The sections below draw L1 on the same fraction (HomeSection.tsx).
    expect(css).toContain(`grid-template-columns: ${pct(HERO.cols[0])} minmax(0, 1fr);`);
    // Base and the strip from the viewport (with its floor), never from a grown hero.
    expect(css).toContain(`--hero-h: max(100dvh, ${HERO.minHeight}px);`);
    expect(css).toContain(
      `grid-template-rows: calc(var(--hero-h) * ${HERO.base}) auto minmax(0, 1fr) calc(var(--hero-h) * ${HERO.strip});`,
    );
    // The site footer's four cells sit on L1, L2 and L4 (Footer.tsx).
    const footer = [HERO.cols[0], HERO.cols[1], HERO.cols[3], 1];
    const footerCols = footer.map((e, i) => pct(e - (i ? footer[i - 1] : 0))).join(" ");
    expect(footerCols).toBe("30.3% 17.7% 26.5% 25.5%");
    expect(css).toContain(`grid-template-columns: ${footerCols};`);
    // Its lines are each cell's right border, as in the hero and the sections, so
    // they continue them with no 1px jog (a next cell's left border would not).
    expect(css).toMatch(/\.site-footer-cell:not\(\[data-cell="extras"\]\) \{\s*border-right: 1px solid var\(--line\);/);
    expect(css).not.toMatch(/\.site-footer-cell \+ \.site-footer-cell/);
    // One gutter, declared once for the first screen, the sections and the footer.
    expect(css).toMatch(
      new RegExp(`\\.home-hero,\\s*\\.home-section,\\s*\\.site-footer \\{\\s*--pad: ${HERO.pad * 100}vw;`),
    );
    expect(css.match(/--pad:/g)).toHaveLength(1);
    // The key, inside the matrix's container: 100% is the stats cell (L1 to the edge).
    expect(css).toContain(`width: calc(100% * ${HERO.cols[0]} / ${(1 - HERO.cols[0]).toFixed(3)} - 2 * var(--pad));`);
    // L3 beside the matrix only: L1 to L3 over L1 to the edge, from the matrix box.
    expect(css).toContain(
      `background-position: calc((100cqw + 2 * var(--pad)) * ${(HERO.cols[2] - HERO.cols[0]).toFixed(3)} / ${(1 - HERO.cols[0]).toFixed(3)} - var(--pad) - 1px) 0;`,
    );
  });

  it("draws no L3 through the stats row, whose 12+ stat spans it", () => {
    const hero = readFileSync("components/home/Hero.tsx", "utf8");
    const css = readFileSync("app/globals.css", "utf8");
    expect(hero).toMatch(/data-rule="2"/);
    expect(hero).toMatch(/data-rule="4"/);
    expect(hero).not.toMatch(/data-rule="3"/);
    expect(css).not.toMatch(/\[data-rule="3"\]/);
    // The 12+ stat is the one that spans L3 (subgrid columns 2 to 4: L2 to L4).
    expect(css).toContain('.home-hero [data-stat="ship"] { grid-column: 2 / 4; }');
  });

  it("spans the matrix across its cell's whole inner width", () => {
    for (const W of [1440, 1280]) {
      const inner = (1 - HERO.cols[0] - 2 * HERO.pad) * W; // L1+pad to the edge less pad
      expect(60 * matrixPitch(inner, 60)).toBeCloseTo(inner, 9);
    }
    expect(matrixPitch((1 - HERO.cols[0] - 2 * HERO.pad) * 1440, 60)).toBeCloseTo(16.128, 9);
    // A new year adds columns and the pitch shrinks to keep the width.
    expect(72 * matrixPitch(860.16, 72)).toBeCloseTo(860.16, 9);
  });

  it("keeps the CSS pitch on the same formula, and grows rather than clips", () => {
    const css = readFileSync("app/globals.css", "utf8");
    expect(css).toContain("--mx-pitch: calc(100cqw / var(--months));");
    expect(css).not.toMatch(/--mx-pitch: min\(/);
    expect(css).not.toMatch(/\.matrix-area \{[^}]*container-type: size;/);
    // At least one screen, taller when the matrix needs it; clipped, never a scroll container.
    expect(css).toMatch(/\.home-hero \{[^}]*min-height: var\(--hero-h\);[^}]*overflow: clip;/);
    expect(css).not.toMatch(/\.home-hero \{[^}]*\bheight: 100dvh;/);
  });
});
