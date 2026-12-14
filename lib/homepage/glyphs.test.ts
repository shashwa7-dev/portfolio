import { describe, expect, it } from "vitest";
import { DIGITS, yearGlyphCells } from "./glyphs";

const MOCKUP = {
  2: ["01110", "10001", "00001", "00010", "00100", "01000", "11111"],
  3: ["11111", "00010", "00100", "00010", "00001", "10001", "01110"],
  4: ["00010", "00110", "01010", "10010", "11111", "00010", "00010"],
  5: ["11111", "10000", "11110", "00001", "00001", "10001", "01110"],
  6: ["00110", "01000", "10000", "11110", "10001", "10001", "01110"],
};

function litCells(rows: readonly string[], col0: number) {
  const out: { col: number; row: number }[] = [];
  rows.forEach((r, row) => {
    [...r].forEach((ch, k) => {
      if (ch === "1") out.push({ col: col0 + k, row });
    });
  });
  return out;
}

describe("glyphs", () => {
  it("has ten 5x7 digits, 2 to 6 exactly as the mockup draws them", () => {
    expect(Object.keys(DIGITS).sort()).toEqual(["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"]);
    for (const rows of Object.values(DIGITS)) {
      expect(rows).toHaveLength(7);
      rows.forEach((r) => expect(r).toMatch(/^[01]{5}$/));
    }
    for (const [d, rows] of Object.entries(MOCKUP)) {
      expect(DIGITS[d as keyof typeof DIGITS]).toEqual(rows);
    }
    expect(new Set(Object.values(DIGITS).map((r) => r.join())).size).toBe(10);
  });
  it("spells each year's last two digits in its twelve columns", () => {
    const cells = yearGlyphCells(2022, 2026);
    expect(cells.every((c) => c.row >= 0 && c.row <= 6 && c.col < 60)).toBe(true);
    expect(cells.some((c) => c.col % 12 === 5 || c.col % 12 === 11)).toBe(false);
    const four = cells.filter((c) => c.col >= 30 && c.col <= 34);
    expect(four).toEqual(litCells(DIGITS["4"], 30));
  });
  it("grows into a new year without code changes", () => {
    const seven = yearGlyphCells(2022, 2027).filter((c) => c.col >= 66 && c.col <= 70);
    expect(seven).toEqual(litCells(DIGITS["7"], 66));
  });
});
