import { join } from "node:path";
import sharp, { type Sharp } from "sharp";
import { describe, expect, it } from "vitest";
import { starterPack } from "./config";
import { BLUR_SIGMA, renderBlur } from "./frost";

const MASCOT = join("public", starterPack.mascot.src);
/** A copy of the current photo differs by about 1 to 2; a mirrored photo by 8 to 18. */
const DRIFT = 6;
const LEVELS = [
  ["light", starterPack.mascot.blurLight],
  ["frost", starterPack.mascot.frost],
  ["heavy", starterPack.mascot.blurHeavy],
] as const;

/** Mean absolute difference per channel between two images of the same size, as RGBA. */
async function difference(a: Sharp, b: Sharp): Promise<number> {
  const [x, y] = await Promise.all([a.ensureAlpha().raw().toBuffer(), b.ensureAlpha().raw().toBuffer()]);
  expect(x.length).toBe(y.length);
  let sum = 0;
  for (let i = 0; i < x.length; i++) sum += Math.abs(x[i] - y[i]);
  return sum / x.length;
}

describe("the figure's pre-blurred copies (the strip's frost and the bottom's progressive blur)", () => {
  for (const [level, src] of LEVELS) {
    it(`${level} is the current mascot, blurred (re-run npm run badge:frost if not)`, async () => {
      expect(await difference(renderBlur(MASCOT, BLUR_SIGMA[level]), sharp(join("public", src)))).toBeLessThan(DRIFT);
    });
  }

  it("would notice a new figure of the same size", async () => {
    const moved = await sharp(MASCOT).flop().toBuffer();
    expect(await difference(renderBlur(moved, BLUR_SIGMA.frost), sharp(join("public", starterPack.mascot.frost)))).toBeGreaterThan(DRIFT);
  });

  it("blurs more at each step down the badge", () => {
    expect(BLUR_SIGMA.light).toBeLessThan(BLUR_SIGMA.frost);
    expect(BLUR_SIGMA.frost).toBeLessThan(BLUR_SIGMA.heavy);
  });
});
