/**
 * Renders the badge strip's frosted figure: a small, blurred, slightly more
 * saturated copy of the mascot, so the glass needs no live `filter: blur`.
 * Re-run with `npm run badge:frost` whenever public/starter-pack/mascot.webp
 * changes (lib/starter-pack/config.test.ts fails until you do).
 * Spec: docs/superpowers/specs/2026-12-07-badge-holo-glass-design.md
 */
import sharp from "sharp";

const SRC = "public/starter-pack/mascot.webp";
const OUT = "public/starter-pack/mascot-frost.webp";

// Half size is plenty once blurred. The blur is the mockup's 5 CSS px at the
// badge's size, measured in the half-size image's pixels.
const info = await sharp(SRC)
  .resize({ height: 415 })
  .blur(6.5)
  .modulate({ saturation: 1.3 })
  .webp({ quality: 70 })
  .toFile(OUT);

console.log(`${OUT}: ${info.width} x ${info.height}, ${info.size} bytes`);
