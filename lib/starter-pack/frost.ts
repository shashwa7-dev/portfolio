/**
 * The figure's pre-blurred copy: a small, blurred, slightly more saturated
 * copy of the mascot, so the badge needs no live `filter: blur`. `frost` is
 * the strip's glass. Build time only (it uses sharp): `npm run badge:frost`
 * writes it, and frost.test.ts re-renders it to catch a mascot that changed
 * without a new copy. Never import this from
 * app/ or components/.
 * Spec: docs/superpowers/specs/2026-12-07-badge-holo-glass-design.md
 */
import sharp, { type Sharp } from "sharp";

/** Each level's blur, in the half-size image's pixels. `frost` is the mockup's 5 CSS px at the badge's size. */
export const BLUR_SIGMA = { frost: 6.5 } as const;
export type BlurLevel = keyof typeof BLUR_SIGMA;

/** Half size is plenty once blurred. */
export function renderBlur(input: string | Buffer, sigma: number): Sharp {
  return sharp(input).resize({ height: 415 }).blur(sigma).modulate({ saturation: 1.3 });
}
