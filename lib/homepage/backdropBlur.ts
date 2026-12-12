/**
 * The first screen backdrop's pre-blurred copies: the photo at half size,
 * blurred at three strengths, so the edges can dissolve into soft focus with
 * no live `filter: blur`. Build time only (it uses sharp): `npm run
 * home:backdrop-blur` writes them, and backdrop.test.ts re-renders them to
 * catch a photo that changed without new copies. Never import this from app/
 * or components/.
 */
import sharp, { type Sharp } from "sharp";

export const BACKDROP_SRC = "public/home/backdrop-kitchen.webp";

/**
 * Each level's blur sigma, in the half-size image's pixels. The photo is shown
 * about 1.55x larger than that, so these read as roughly 6, 16 and 34 CSS px.
 */
export const BACKDROP_BLUR = {
  soft: { sigma: 4, file: "public/home/backdrop-kitchen-b1.webp" },
  softer: { sigma: 10, file: "public/home/backdrop-kitchen-b2.webp" },
  softest: { sigma: 22, file: "public/home/backdrop-kitchen-b3.webp" },
} as const;
export type BackdropBlurLevel = keyof typeof BACKDROP_BLUR;

export function renderBackdropBlur(input: string | Buffer, sigma: number): Sharp {
  return sharp(input).resize({ height: 515 }).blur(sigma);
}
