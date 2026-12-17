import { describe, expect, it } from "vitest";
import { nudge, splitStrong } from "./text";

describe("splitStrong", () => {
  it("returns plain text as one run", () => {
    expect(splitStrong("Pay once.")).toEqual([{ text: "Pay once.", strong: false }]);
  });
  it("marks **runs** and drops the asterisks", () => {
    expect(splitStrong("the **payer**: it")).toEqual([
      { text: "the ", strong: false },
      { text: "payer", strong: true },
      { text: ": it", strong: false },
    ]);
  });
});

describe("nudge, the slider's arrow keys", () => {
  it("moves 5 points and stays within 0 to 100", () => {
    expect(nudge(50, "ArrowRight")).toBe(55);
    expect(nudge(50, "ArrowUp")).toBe(55);
    expect(nudge(50, "ArrowLeft")).toBe(45);
    expect(nudge(50, "ArrowDown")).toBe(45);
    expect(nudge(98, "ArrowRight")).toBe(100);
    expect(nudge(2, "ArrowLeft")).toBe(0);
  });
  it("leaves every other key to the browser", () => {
    for (const key of ["Home", "End", "Tab", "a"]) expect(nudge(50, key)).toBeNull();
  });
});
