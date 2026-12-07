/**
 * The figure's pre-blurred copies: small, blurred, slightly more saturated
 * copies of the mascot, so the badge needs no live `filter: blur`. `frost` is
 * the strip's glass; `light`, `frost` and `heavy` stack in bands at the
 * bottom of the card as a progressive blur. Build time only (it uses sharp):
 * `npm run badge:frost` writes them, and frost.test.ts re-renders them to
 * catch a mascot that changed without new copies. Never import this from
 * app/ or components/.
 * Spec: docs/superpowers/specs/2026-12-07-badge-holo-glass-design.md
 */
import sharp, { type Sharp } from "sharp";

/**
 * Each level's blur, in the half-size image's pixels. `frost` is the mockup's
 * 5 CSS px at the badge's size; `light` and `heavy` bracket it.
 */
export const BLUR_SIGMA = { light: 2.5, frost: 6.5, heavy: 13 } as const;
export type BlurLevel = keyof typeof BLUR_SIGMA;

/** Half size is plenty once blurred. */
export function renderBlur(input: string | Buffer, sigma: number): Sharp {
  return sharp(input).resize({ height: 415 }).blur(sigma).modulate({ saturation: 1.3 });
}
