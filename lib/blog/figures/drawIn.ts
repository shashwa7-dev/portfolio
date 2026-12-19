/**
 * Whether a figure plays its draw-in. It plays once, as it first scrolls into
 * view. A figure already on screen (or above it) when the page hydrates keeps
 * its finished drawing, since blanking it to play would flash; so does every
 * figure under reduced motion. Without JavaScript nothing ever arms.
 */
export function drawInStart({
  top,
  viewportHeight,
  reducedMotion,
}: {
  top: number;
  viewportHeight: number;
  reducedMotion: boolean;
}): "skip" | "arm" {
  if (reducedMotion) return "skip";
  return top < viewportHeight ? "skip" : "arm";
}

/** Marks past this order share its delay, so a long figure does not keep drawing for seconds. */
export const DRAW_STEPS_MAX = 12;

/**
 * A figure plays once its top has passed this far up the viewport. Set by
 * position, not by the visible share of the figure, which a figure taller
 * than about three screens could never reach.
 */
export const DRAW_ROOT_MARGIN = "0px 0px -35% 0px";

/** The reader's draw-in speeds, as multipliers; the middle one is the default. */
export const DRAW_SPEEDS = [0.5, 1, 2] as const;
export type DrawSpeed = (typeof DRAW_SPEEDS)[number];
