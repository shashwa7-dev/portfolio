import { describe, expect, it } from "vitest";
import { BRAND_SIZE, dotsPath, markMaskUrl } from "./brandBitmap";

const dots = (d: string) => d.split("M").length - 1;

describe("brand bitmap", () => {
  it("is a 31 x 31 grid with 212 lit and 725 unlit dots", () => {
    expect(BRAND_SIZE).toBe(31);
    expect(dots(dotsPath("#"))).toBe(212);
    expect(dots(dotsPath("."))).toBe(725);
  });

  it("builds the mark's mask from the lit dots only", () => {
    const url = markMaskUrl();
    expect(url.startsWith('url("data:image/svg+xml,')).toBe(true);
    const svg = decodeURIComponent(url.slice('url("data:image/svg+xml,'.length, -2));
    expect(svg).toContain("viewBox='0 0 31 31'");
    expect(svg).toContain("stroke-linecap='round'");
    expect(dots(svg.match(/d='([^']*)'/)![1])).toBe(212);
  });
});
