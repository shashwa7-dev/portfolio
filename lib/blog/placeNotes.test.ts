import { describe, expect, it } from "vitest";
import { placeNotes } from "./placeNotes";

describe("placeNotes", () => {
  it("keeps notes at their markers when they fit", () => {
    expect(placeNotes([{ anchor: 0, height: 40 }, { anchor: 200, height: 40 }], 16)).toEqual([0, 200]);
  });

  it("pushes an overlapping note down", () => {
    expect(placeNotes([{ anchor: 100, height: 80 }, { anchor: 120, height: 40 }], 16)).toEqual([100, 196]);
  });

  it("pushes in a chain", () => {
    const notes = [0, 10, 20].map((anchor) => ({ anchor, height: 50 }));
    expect(placeNotes(notes, 16)).toEqual([0, 66, 132]);
  });

  it("two markers a line apart do not overlap", () => {
    const [a, b] = placeNotes([{ anchor: 300, height: 60 }, { anchor: 327, height: 60 }], 16);
    expect(b).toBeGreaterThanOrEqual(a + 60 + 16);
  });

  it("empty input", () => {
    expect(placeNotes([], 16)).toEqual([]);
  });
});
