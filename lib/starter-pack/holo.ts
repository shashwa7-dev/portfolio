/**
 * The badge's holographic strip: where its layers sit and how far the foil
 * slides as the badge turns. Pure. All lengths are card units in the strip's
 * coordinates (the strip's top left is the card's top left).
 * Spec: docs/superpowers/specs/2026-12-07-badge-holo-glass-design.md
 */

/** The oversized foil, centred on the strip's centre (30, 184), so it can slide without showing an edge. */
export const FOIL_LAYER = { x: -300, y: -300, w: 660, h: 968 } as const;
/** How far the foil may slide each way: the layer still covers the strip and the mark at this reach. */
export const FOIL_REACH = 300;
/** The glint: three strips wide, starting one strip to the left. */
export const GLINT_LAYER = { x: -60, w: 180 } as const;
export const GLINT_REACH = 60;
/** The 31x31 dot mark, centred on the strip near its top. */
export const MARK = { x: 10, y: 30, size: 40 } as const;

export type FoilShift = { x: number; y: number; glint: number };

const clamp = (v: number, reach: number) => Math.max(-reach, Math.min(reach, v));

/**
 * The foil's and the glint's offsets for a view of the badge. `swing` is the
 * card's angle in radians; `tiltX` and `tiltY` are the pointer's offsets from
 * the badge box's centre, -0.5 to 0.5. The colours slide with the view angle,
 * the glint at a third of the rate.
 */
export function foilShift(swing: number, tiltX: number, tiltY: number): FoilShift {
  const a = swing * 2.2 + tiltX * 1.6 + tiltY * 0.6;
  return {
    x: clamp(a * 240, FOIL_REACH),
    y: clamp(a * 120 + tiltY * 80, FOIL_REACH),
    glint: clamp(a * 80, GLINT_REACH),
  };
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
