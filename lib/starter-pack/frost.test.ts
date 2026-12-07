import { join } from "node:path";
import sharp, { type Sharp } from "sharp";
import { describe, expect, it } from "vitest";
import { starterPack } from "./config";
import { renderFrost } from "./frost";

const MASCOT = join("public", starterPack.mascot.src);
const FROST = join("public", starterPack.mascot.frost);

/** Mean absolute difference per channel between two images of the same size, as RGBA. */
async function difference(a: Sharp, b: Sharp): Promise<number> {
  const [x, y] = await Promise.all([a.ensureAlpha().raw().toBuffer(), b.ensureAlpha().raw().toBuffer()]);
  expect(x.length).toBe(y.length);
  let sum = 0;
  for (let i = 0; i < x.length; i++) sum += Math.abs(x[i] - y[i]);
  return sum / x.length;
}

describe("the strip's frosted figure", () => {
  it("is the current mascot, blurred (re-run npm run badge:frost if not)", async () => {
    expect(await difference(renderFrost(MASCOT), sharp(FROST))).toBeLessThan(15);
  });

  it("would notice a new figure of the same size", async () => {
    const moved = await sharp(MASCOT).flop().toBuffer();
    expect(await difference(renderFrost(moved), sharp(FROST))).toBeGreaterThan(15);
  });
});
