import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const src = readFileSync("components/home/Wordmark.tsx", "utf8");

describe("the wordmark's first paint is its final size", () => {
  it("never re-fits from metrics measured after the font loads", () => {
    // A late re-fit with wider measured ink shrank the mark on load.
    expect(src).not.toMatch(/useState<Metrics>/);
    expect(src).not.toMatch(/setMetrics/);
  });

  it("fits from DM Sans 600's measured ink, not a rough estimate", () => {
    expect(src).toContain("export const WORDMARK_INK: Ink = { left: -10, right: 730 };");
    expect(src).toContain("export const TAG_WIDTH_AT_100 = 497.5;");
  });
});
