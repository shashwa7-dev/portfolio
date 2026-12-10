/**
 * The hologram's shared maths and recipe: the starter pack badge's foil and
 * the homepage's Get in touch cell move and paint the same way. Pure. The
 * badge's own geometry (layers, reach) stays in lib/starter-pack/holo.ts.
 */

export const clamp = (v: number, reach: number) => Math.max(-reach, Math.min(reach, v));

/**
 * The pointer's offsets from the box's own centre, -0.5 to 0.5 each way.
 * Measured against the box itself, so the foil follows the mouse across it
 * instead of jumping when it enters.
 */
export function pointerTilt(
  clientX: number,
  clientY: number,
  box: { left: number; top: number; width: number; height: number },
): { x: number; y: number } {
  return {
    x: clamp((clientX - box.left) / box.width - 0.5, 0.5),
    y: clamp((clientY - box.top) / box.height - 0.5, 0.5),
  };
}

/** How quickly the foil's tilt catches the pointer: 12% of the way per 60 Hz frame, as previewed. */
const TILT_EASE_S = -1 / (60 * Math.log(1 - 0.12));

/** One step of the tilt's easing toward `target` over `dt` seconds, independent of frame rate. */
export function easeToward(value: number, target: number, dt: number): number {
  return value + (target - value) * (1 - Math.exp(-dt / TILT_EASE_S));
}

/** The view angle: the swing (radians) and the pointer's tilt folded into one number. */
export function tiltAngle(swing: number, tiltX: number, tiltY: number): number {
  return swing * 2.2 + tiltX * 1.6 + tiltY * 0.6;
}

/**
 * The foil's and the glint's offsets for a view angle `a`, in the layer's own
 * units. `reach` is how far the foil may slide each way; the glint moves at
 * `glintGain` per unit of angle, up to `glintReach`.
 */
export function foilOffset(
  a: number,
  tiltY: number,
  p: { reach: number; glintGain: number; glintReach: number },
): { x: number; y: number; glint: number } {
  return {
    x: clamp(a * (p.reach * 0.8), p.reach),
    y: clamp(a * (p.reach * 0.4) + tiltY * ((p.reach * 0.8) / 3), p.reach),
    glint: clamp(a * p.glintGain, p.glintReach),
  };
}

/**
 * The foil recipe as data, painted live by the CSS `--holo-foil` (app/globals.css)
 * and baked by lib/holoSoft.ts. Percentages are of the layer's box; conic
 * angles are CSS degrees (from 12 o'clock, clockwise). lib/holo.test.ts keeps
 * the CSS on these colours.
 */
export const HOLO_FOIL = {
  /** Painted first (on top): a pink bloom at the heart, then a yellow band. */
  blobs: [
    { rx: 22, ry: 14, cx: 50, cy: 50, color: "#f7a6e6", alpha: 1, end: 70 },
    { rx: 30, ry: 9, cx: 50, cy: 46, color: "#fff4a6", alpha: 0xc0 / 255, end: 75 },
  ],
  conic: {
    from: 210,
    stops: [
      { deg: 0, color: "#a7b6f4" },
      { deg: 35, color: "#c4a9f3" },
      { deg: 70, color: "#f2a7e3" },
      { deg: 105, color: "#f6eea4" },
      { deg: 135, color: "#bdf1ac" },
      { deg: 165, color: "#92ecd9" },
      { deg: 200, color: "#9ccaf5" },
      { deg: 230, color: "#a7b6f4" },
      { deg: 265, color: "#c4a9f3" },
      { deg: 290, color: "#f2a7e3" },
      { deg: 315, color: "#f6eea4" },
      { deg: 340, color: "#92ecd9" },
      { deg: 360, color: "#a7b6f4" },
    ],
  },
} as const;
