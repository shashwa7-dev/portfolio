import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { pins } from "./pins";

describe("pins", () => {
  it("pins one to three things", () => {
    expect(pins.length).toBeGreaterThan(0);
    expect(pins.length).toBeLessThanOrEqual(3);
    expect(new Set(pins.map((p) => p.href)).size).toBe(pins.length);
  });
  it("has every picture it shows", () => {
    for (const { avatar, picture } of pins) for (const src of [avatar, picture.src]) expect(existsSync(`public${src}`), src).toBe(true);
  });
});
