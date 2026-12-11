import { describe, expect, it } from "vitest";
import { HERO, cellAt, fitInk, fitMark, focusAt, heroCols, matrixPitch, scrollEdges, tipOver } from "./grid";
import { ROWS } from "./timeline";

const W = 1440;
const cols = heroCols(W); // [0, 436.32, 770.88, 1105.44, 1440]
const rows = [0, 270, 450, 576, 805.5, 900];

describe("grid maths", () => {
  it("fits the ink, not the box, between two lines", () => {
    const ink = { left: -4, right: 796 };
    const { size, x } = fitInk(ink, 200, 454, 673);
    expect(x - (ink.left * size) / 200).toBeCloseTo(454);
    expect(x + (ink.right * size) / 200).toBeCloseTo(673);
  });

  it("puts the spine at L1 and three equal content columns after it", () => {
    expect(cols.map((c) => Math.round(c * 100) / 100)).toEqual([0, 436.32, 770.88, 1105.44, 1440]);
    expect(heroCols(1024)[1]).toBeCloseTo(HERO.spine * 1024, 9);
  });

  it("fits the wordmark from the spine's pad and the tag to the right margin", () => {
    const m = { ink: { left: -12, right: 718 }, tagWidthAt100: 495 };
    const box = { from: 454, to: 1422, gap: 32, maxSize: 1000 };
    const { word, tag } = fitMark(m, box);
    const wordEnd = word.x + (m.ink.right * word.size) / 200;
    const tagEnd = tag.x + (m.tagWidthAt100 * tag.size) / 100;
    expect(word.x - (m.ink.left * word.size) / 200).toBeCloseTo(box.from, 6);
    expect(Math.abs(tagEnd - box.to)).toBeLessThan(1);
    expect(tag.x - wordEnd).toBeGreaterThanOrEqual(31);
    expect(tag.x - wordEnd).toBeLessThanOrEqual(33);
    expect(tag.size).toBe(Math.round(HERO.tagRatio * word.size));
    expect(tag.weight).toBe(300);
  });

  it("caps the wordmark by the row's height and widens the gap instead", () => {
    const m = { ink: { left: -12, right: 718 }, tagWidthAt100: 495 };
    const box = { from: 454, to: 1422, gap: 32, maxSize: 120 };
    const { word, tag } = fitMark(m, box);
    expect(word.size).toBe(120);
    expect(word.x - (m.ink.left * word.size) / 200).toBeCloseTo(box.from, 6);
    expect(Math.abs(tag.x + (m.tagWidthAt100 * tag.size) / 100 - box.to)).toBeLessThan(1);
    expect(tag.x - (word.x + (m.ink.right * word.size) / 200)).toBeGreaterThan(32);
    expect(tag.size).toBe(Math.round(HERO.tagRatio * 120));
  });

  it("lightens the tag only from 28px", () => {
    const m = { ink: { left: -12, right: 718 }, tagWidthAt100: 495 };
    const box = { from: 0, to: 2000, gap: 32 };
    // 0.21 * 133 = 27.93 rounds to 28; 0.21 * 130 = 27.3 rounds to 27.
    expect(fitMark(m, { ...box, maxSize: 133 }).tag).toMatchObject({ size: 28, weight: 300 });
    expect(fitMark(m, { ...box, maxSize: 130 }).tag).toMatchObject({ size: 27, weight: 400 });
  });

  it("snaps the highlight to the cell under the pointer", () => {
    const identity = { x0: 0, x1: cols[1], y0: 0, y1: 450 };
    expect(cellAt(100, 100, cols, rows)).toEqual(identity);
    expect(cellAt(100, 400, cols, rows)).toEqual(identity);
    const wordmark = { x0: cols[1], x1: 1440, y0: 0, y1: 270 };
    expect(cellAt(500, 100, cols, rows)).toEqual(wordmark);
    expect(cellAt(1300, 100, cols, rows)).toEqual(wordmark);
    const lede = { x0: cols[1], x1: cols[3], y0: 270, y1: 450 };
    expect(cellAt(500, 300, cols, rows)).toEqual(lede);
    expect(cellAt(900, 300, cols, rows)).toEqual(lede);
    expect(cellAt(1200, 300, cols, rows)).toEqual({ x0: cols[3], x1: 1440, y0: 270, y1: 450 });
    const key = { x0: 0, x1: cols[1], y0: 450, y1: 805.5 };
    expect(cellAt(100, 500, cols, rows)).toEqual(key);
    expect(cellAt(100, 700, cols, rows)).toEqual(key);
  });

  it("keeps each stat cell alone and the timeline as one", () => {
    expect(cellAt(600, 500, cols, rows)).toEqual({ x0: cols[1], x1: cols[2], y0: 450, y1: 576 });
    expect(cellAt(900, 500, cols, rows)).toEqual({ x0: cols[2], x1: cols[3], y0: 450, y1: 576 });
    expect(cellAt(1200, 500, cols, rows)).toEqual({ x0: cols[3], x1: 1440, y0: 450, y1: 576 });
    const timeline = { x0: cols[1], x1: 1440, y0: 576, y1: 805.5 };
    expect(cellAt(600, 700, cols, rows)).toEqual(timeline);
    expect(cellAt(1300, 700, cols, rows)).toEqual(timeline);
  });

  it("gives the strip no cell, and edges to the cell they start", () => {
    expect(cellAt(500, 850, cols, rows)).toBeNull();
    expect(cellAt(500, rows[4], cols, rows)).toBeNull();
    expect(cellAt(cols[1], 100, cols, rows)).toEqual({ x0: cols[1], x1: 1440, y0: 0, y1: 270 });
    expect(cellAt(cols[3], 500, cols, rows)).toEqual({ x0: cols[3], x1: 1440, y0: 450, y1: 576 });
  });

  it("picks the stat under the pointer, in the stats row only", () => {
    const g = { cols, rows };
    expect(focusAt(cols[1], 500, g)).toBe("reach");
    expect(focusAt(cols[2] - 1, 500, g)).toBe("reach");
    expect(focusAt(cols[2], 500, g)).toBe("ship");
    expect(focusAt(cols[3] - 1, 500, g)).toBe("ship");
    expect(focusAt(cols[3], 500, g)).toBe("years");
    expect(focusAt(W - 1, 500, g)).toBe("years");
    expect(focusAt(300, 500, g)).toBeNull(); // left of the spine
    expect(focusAt(600, rows[2], g)).toBe("reach");
    expect(focusAt(600, rows[2] - 1, g)).toBeNull();
    expect(focusAt(600, rows[3], g)).toBeNull();
    expect(focusAt(600, 700, g)).toBeNull();
  });

  it("fits the matrix to its row: a month a cell, ROWS cells high at most", () => {
    expect(matrixPitch(1000, 133, 60)).toBeCloseTo(133 / ROWS, 9);
    expect(matrixPitch(1000, 133, 60)).toBeCloseTo(133 / 8, 9);
    expect(matrixPitch(600, 400, 60)).toBe(10);
    expect(matrixPitch(1000, 100, 60, 4)).toBe(1000 / 60);
    expect(matrixPitch(1000, 40, 60, 4)).toBe(10);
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
});
