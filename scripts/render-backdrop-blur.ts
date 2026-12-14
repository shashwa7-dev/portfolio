/**
 * Writes the first screen backdrop's three pre-blurred copies
 * (lib/homepage/backdropBlur.ts). Re-run with `npm run home:backdrop-blur`
 * whenever public/home/backdrop-kitchen.webp changes; the freshness test in
 * lib/homepage/backdrop.test.ts fails until you do.
 */
import { BACKDROP_BLUR, BACKDROP_SRC, renderBackdropBlur, type BackdropBlurLevel } from "../lib/homepage/backdropBlur";

for (const level of Object.keys(BACKDROP_BLUR) as BackdropBlurLevel[]) {
  const { sigma, file } = BACKDROP_BLUR[level];
  renderBackdropBlur(BACKDROP_SRC, sigma)
    .webp({ quality: 70 })
    .toFile(file)
    .then((info) => console.log(`${file}: ${info.width} x ${info.height}, ${info.size} bytes`));
}
