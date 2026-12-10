/**
 * The homepage hologram's soft-focused foil, baked into an image so the page
 * needs no live `filter: blur`. Draws HOLO_FOIL (lib/holo.ts) with
 * @napi-rs/canvas, then blurs and saturates it with sharp. The sigma stands
 * in for the mockup's blur(26px) on a ~1230px foil layer (26 * 512 / 1230 ~ 11).
 * Build time only: `npm run holo:soft` writes public/home/holo-soft.webp, and
 * holoSoft.test.ts re-renders it to catch a recipe that changed without a new
 * image. Never import this from app/ or components/.
 */
import { createCanvas } from "@napi-rs/canvas";
import sharp from "sharp";
import { HOLO_FOIL } from "./holo";

export const HOLO_SOFT = { size: 512, sigma: 11, saturation: 1.2 } as const;

/** "#rrggbb" with an alpha 0 to 1, as rgba(). */
function rgba(hex: string, alpha: number): string {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${n >> 16}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
}

/** The sharp foil, painted bottom to top: the conic, then the blobs last to first (CSS lists the top layer first). */
function drawFoil(): Buffer {
  const { size } = HOLO_SOFT;
  const canvas = createCanvas(size, size);
  const ctx = canvas.getContext("2d");

  // CSS conic angles run clockwise from 12 o'clock; the canvas's from 3 o'clock.
  const { from, stops } = HOLO_FOIL.conic;
  const conic = ctx.createConicGradient(((from - 90) * Math.PI) / 180, size / 2, size / 2);
  for (const s of stops) conic.addColorStop(s.deg / 360, s.color);
  ctx.fillStyle = conic;
  ctx.fillRect(0, 0, size, size);

  for (const b of [...HOLO_FOIL.blobs].reverse()) {
    const cx = (b.cx / 100) * size;
    const cy = (b.cy / 100) * size;
    const rx = (b.rx / 100) * size;
    const ry = (b.ry / 100) * size;
    // A unit circle stretched into the ellipse; the fill rect is mapped back to the whole canvas.
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(rx, ry);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, rgba(b.color, b.alpha));
    g.addColorStop(b.end / 100, rgba(b.color, 0));
    ctx.fillStyle = g;
    ctx.fillRect(-cx / rx, -cy / ry, size / rx, size / ry);
    ctx.restore();
  }
  return canvas.toBuffer("image/png");
}

export function renderHoloSoft(): Promise<Buffer> {
  return sharp(drawFoil())
    .blur(HOLO_SOFT.sigma)
    .modulate({ saturation: HOLO_SOFT.saturation })
    .webp({ quality: 70 })
    .toBuffer();
}
