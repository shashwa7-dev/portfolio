import { describe, expect, it } from "vitest";
import { drawInStart } from "./drawIn";

describe("drawInStart", () => {
  it("never plays under reduced motion", () => {
    expect(drawInStart({ top: 2000, viewportHeight: 800, reducedMotion: true })).toBe("skip");
  });
  it("keeps a figure already on screen or above it finished", () => {
    expect(drawInStart({ top: 200, viewportHeight: 800, reducedMotion: false })).toBe("skip");
    expect(drawInStart({ top: -400, viewportHeight: 800, reducedMotion: false })).toBe("skip");
  });
  it("arms a figure below the fold", () => {
    expect(drawInStart({ top: 900, viewportHeight: 800, reducedMotion: false })).toBe("arm");
  });
});
