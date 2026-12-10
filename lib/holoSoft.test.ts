import { readFileSync } from "node:fs";
import sharp from "sharp";
import { expect, it } from "vitest";
import { HOLO_FOIL } from "./holo";
import { drawFoil, HOLO_SOFT, renderHoloSoft } from "./holoSoft";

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
  expect(await meanAbsDiff(await renderHoloSoft(), readFileSync("public/home/holo-soft.webp"))).toBeLessThan(0.5);
});

it("is small enough to ship", () => {
  expect(readFileSync("public/home/holo-soft.webp").length).toBeLessThan(40 * 1024);
  expect(HOLO_SOFT.size).toBe(512);
});

/** The conic's colour at a CSS angle (degrees clockwise from 12 o'clock), read from the recipe. */
function expectedAt(cssDeg: number): number[] {
  const rel = (((cssDeg - HOLO_FOIL.conic.from) % 360) + 360) % 360;
  const st = HOLO_FOIL.conic.stops;
  const i = st.findIndex((s, k) => k < st.length - 1 && rel >= s.deg && rel <= st[k + 1].deg);
  const t = (rel - st[i].deg) / (st[i + 1].deg - st[i].deg);
  const c = (h: string) => [1, 3, 5].map((j) => parseInt(h.slice(j, j + 2), 16));
  const [a, b] = [c(st[i].color), c(st[i + 1].color)];
  return a.map((v, k) => v + (b[k] - v) * t);
}

it("starts the baked conic where the CSS does (compass pixels, away from the blobs)", async () => {
  const { data, info } = await sharp(drawFoil()).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const at = (x: number, y: number) => Array.from(data.subarray((y * info.width + x) * 4, (y * info.width + x) * 4 + 3));
  const s = HOLO_SOFT.size;
  const probes: [number, number, number][] = [
    [s - 2, s / 2, 90], // 3 o'clock
    [s / 2, s - 2, 180], // 6 o'clock
    [1, s / 2, 270], // 9 o'clock
    [s / 2, 1, 0], // 12 o'clock
  ];
  for (const [x, y, deg] of probes) {
    const want = expectedAt(deg);
    at(x, y).forEach((v, k) => expect(Math.abs(v - want[k]), `${deg}deg channel ${k} got ${at(x, y)} want ${want.map(Math.round)}`).toBeLessThan(10));
  }
});
