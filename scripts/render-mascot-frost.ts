/**
 * Writes the figure's pre-blurred copies (lib/starter-pack/frost.ts): the
 * strip's frost and the progressive blur's light and heavy levels.
 * Re-run with `npm run badge:frost` whenever public/starter-pack/mascot.webp
 * changes; lib/starter-pack/frost.test.ts fails until you do.
 */
import { BLUR_SIGMA, renderBlur, type BlurLevel } from "../lib/starter-pack/frost";

const SRC = "public/starter-pack/mascot.webp";
const OUT: Record<BlurLevel, string> = {
  light: "public/starter-pack/mascot-blur-light.webp",
  frost: "public/starter-pack/mascot-frost.webp",
  heavy: "public/starter-pack/mascot-blur-heavy.webp",
};

for (const level of Object.keys(OUT) as BlurLevel[]) {
  renderBlur(SRC, BLUR_SIGMA[level])
    .webp({ quality: 70 })
    .toFile(OUT[level])
    .then((info) => console.log(`${OUT[level]}: ${info.width} x ${info.height}, ${info.size} bytes`));
}
