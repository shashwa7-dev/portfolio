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

/** How much of a figure must be visible before it plays. */
export const DRAW_THRESHOLD = 0.35;
