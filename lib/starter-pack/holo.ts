/**
 * The badge's holographic strip: where its layers sit and how far the foil
 * slides as the badge turns, with the maths that moves it (the pointer's tilt,
 * its easing and the view angle). Pure. The foil's colours are `--holo-foil` in
 * app/globals.css. All lengths are card units in the strip's
 * coordinates (the strip's top left is the card's top left).
 * Spec: docs/superpowers/specs/2026-12-07-badge-holo-glass-design.md
 */

const clamp = (v: number, reach: number) => Math.max(-reach, Math.min(reach, v));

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
function tiltAngle(swing: number, tiltX: number, tiltY: number): number {
  return swing * 2.2 + tiltX * 1.6 + tiltY * 0.6;
}

/**
 * The foil's and the glint's offsets for a view angle `a`, in the layer's own
 * units. `reach` is how far the foil may slide each way; the glint moves at
 * `glintGain` per unit of angle, up to `glintReach`.
 */
function foilOffset(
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

/** The oversized foil, centred on the strip's centre (30, 184), so it can slide without showing an edge. */
export const FOIL_LAYER = { x: -300, y: -300, w: 660, h: 968 } as const;
/** How far the foil may slide each way: the layer still covers the strip at this reach. */
export const FOIL_REACH = 300;
/** The glint: three strips wide, starting one strip to the left. */
export const GLINT_LAYER = { x: -60, w: 180 } as const;
export const GLINT_REACH = 60;

export type FoilShift = { x: number; y: number; glint: number };

/**
 * The foil's and the glint's offsets for a view of the badge. `swing` is the
 * card's angle in radians; `tiltX` and `tiltY` are the pointer's offsets from
 * the badge box's centre, -0.5 to 0.5. The colours slide with the view angle,
 * the glint at a third of the rate.
 */
export function foilShift(swing: number, tiltX: number, tiltY: number): FoilShift {
  return foilOffset(tiltAngle(swing, tiltX, tiltY), tiltY, { reach: FOIL_REACH, glintGain: 80, glintReach: GLINT_REACH });
}

/** Below this a change is not worth a write; the small allowance keeps 0.05 itself (3.05 - 3) on the moved side. */
const STILL = 0.05 - 1e-9;

/**
 * Whether a new shift is worth writing: any part moved by 0.05 units or more.
 * A NaN in `prev` (nothing written yet) always counts as moved.
 */
export function foilMoved(prev: FoilShift, next: FoilShift): boolean {
  return !(Math.abs(prev.x - next.x) < STILL) || !(Math.abs(prev.y - next.y) < STILL) || !(Math.abs(prev.glint - next.glint) < STILL);
}
