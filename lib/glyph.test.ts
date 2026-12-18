import { describe, expect, it } from "vitest";
import { glyph, glyphAccent } from "./glyph";

const bits = (label: string) => glyph(label).map((on) => (on ? 1 : 0));
const samples = Array.from({ length: 200 }, (_, i) => `post-${i}`);

describe("glyph", () => {
  // Recorded from SectionGlyph's own glyph() before it moved here, so the move is a no-op.
  it("keeps the section patterns", () => {
    expect(bits("Work")).toEqual([1, 0, 1, 0, 1, 0, 0, 1, 0]);
    expect(bits("Writing")).toEqual([1, 0, 1, 1, 0, 1, 1, 1, 1]);
    expect(bits("Projects")).toEqual([1, 1, 1, 0, 1, 0, 1, 1, 0]);
    expect(bits("Currently")).toEqual([1, 0, 0, 0, 0, 0, 1, 1, 1]);
    expect(bits("Say hi")).toEqual([1, 1, 0, 0, 0, 1, 1, 0, 1]);
  });

  it("lights four to seven dots", () => {
    for (const s of samples) {
      const lit = glyph(s).filter(Boolean).length;
      expect(lit, s).toBeGreaterThanOrEqual(4);
      expect(lit, s).toBeLessThanOrEqual(7);
    }
  });
});

describe("glyphAccent", () => {
  it("is a lit cell", () => {
    for (const s of samples) expect(glyph(s)[glyphAccent(s)], s).toBe(true);
  });

  it("is stable", () => {
    expect(glyphAccent("building-a-nudge-service")).toBe(glyphAccent("building-a-nudge-service"));
  });
});
