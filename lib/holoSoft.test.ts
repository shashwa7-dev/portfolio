import { readFileSync } from "node:fs";
import sharp from "sharp";
import { expect, it } from "vitest";
import { HOLO_SOFT, renderHoloSoft } from "./holoSoft";

const raw = (b: Buffer) => sharp(b).ensureAlpha().raw().toBuffer();

/** Mean absolute difference per channel between two encoded images. */
async function meanAbsDiff(a: Buffer, b: Buffer): Promise<number> {
  const [x, y] = await Promise.all([raw(a), raw(b)]);
  expect(x.length).toBe(y.length);
  let sum = 0;
  for (let i = 0; i < x.length; i++) sum += Math.abs(x[i] - y[i]);
  return sum / x.length;
}

it("matches a fresh render (run npm run holo:soft after changing HOLO_FOIL)", async () => {
  expect(await meanAbsDiff(await renderHoloSoft(), readFileSync("public/home/holo-soft.webp"))).toBeLessThan(15);
});

it("is small enough to ship", () => {
  expect(readFileSync("public/home/holo-soft.webp").length).toBeLessThan(40 * 1024);
  expect(HOLO_SOFT.size).toBe(512);
});
