/**
 * The badge strip's frosted figure: a small, blurred, slightly more saturated
 * copy of the mascot, so the glass needs no live `filter: blur`. Build time
 * only (it uses sharp): `npm run badge:frost` writes it, and frost.test.ts
 * re-renders it to catch a mascot that changed without a new frost. Never
 * import this from app/ or components/.
 * Spec: docs/superpowers/specs/2026-12-07-badge-holo-glass-design.md
 */
import sharp, { type Sharp } from "sharp";

/**
 * Half size is plenty once blurred. The blur is the mockup's 5 CSS px at the
 * badge's size, measured in the half-size image's pixels.
 */
export function renderFrost(input: string | Buffer): Sharp {
  return sharp(input).resize({ height: 415 }).blur(6.5).modulate({ saturation: 1.3 });
}
