import { describe, expect, it } from "vitest";
import { segment, stepCount, wrap } from "./nudgeSteps";

describe("nudgeSteps", () => {
  it("wraps both ways", () => {
    expect(wrap(0, 6)).toBe(0);
    expect(wrap(6, 6)).toBe(0);
    expect(wrap(-1, 6)).toBe(5);
    expect(wrap(-7, 6)).toBe(5);
    expect(wrap(13, 6)).toBe(1);
  });

  it("refuses an empty count", () => {
    expect(() => wrap(1, 0)).toThrow(/above 0/);
  });

  it("marks segments before, at and after the current one", () => {
    expect([0, 1, 2].map((i) => segment(i, 0))).toEqual(["here", "next", "next"]);
    expect([0, 1, 2].map((i) => segment(i, 1))).toEqual(["done", "here", "next"]);
    expect([0, 1, 2].map((i) => segment(i, 2))).toEqual(["done", "done", "here"]);
  });

  it("counts steps from 01, padded", () => {
    expect(stepCount(0, 6)).toBe("01 / 06");
    expect(stepCount(1, 6)).toBe("02 / 06");
    expect(stepCount(-1, 6)).toBe("06 / 06");
  });
});
