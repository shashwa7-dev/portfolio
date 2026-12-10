type Digit = "0" | "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "9";

/** 5x7 dot digits, "1" lit. */
export const DIGITS: Record<Digit, readonly string[]> = {
  "0": ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
  "1": ["00100", "01100", "00100", "00100", "00100", "00100", "01110"],
  "2": ["01110", "10001", "00001", "00010", "00100", "01000", "11111"],
  "3": ["11111", "00010", "00100", "00010", "00001", "10001", "01110"],
  "4": ["00010", "00110", "01010", "10010", "11111", "00010", "00010"],
  "5": ["11111", "10000", "11110", "00001", "00001", "10001", "01110"],
  "6": ["00110", "01000", "10000", "11110", "10001", "10001", "01110"],
  "7": ["11111", "00001", "00010", "00100", "01000", "01000", "01000"],
  "8": ["01110", "10001", "10001", "01110", "10001", "10001", "01110"],
  "9": ["01110", "10001", "10001", "01111", "00001", "00010", "01100"],
};

/**
 * Lit cells spelling each year's last two digits inside its twelve columns:
 * the first digit at offsets 0 to 4, the second at 6 to 10.
 */
export function yearGlyphCells(
  startYear: number,
  endYear: number,
): { col: number; row: number }[] {
  const cells: { col: number; row: number }[] = [];
  for (let y = startYear; y <= endYear; y++) {
    const text = String(y % 100).padStart(2, "0");
    const base = (y - startYear) * 12;
    [...text].forEach((ch, i) => {
      const rows = DIGITS[ch as Digit];
      const col0 = base + i * 6;
      rows.forEach((r, row) => {
        [...r].forEach((c, k) => {
          if (c === "1") cells.push({ col: col0 + k, row });
        });
      });
    });
  }
  return cells;
}
