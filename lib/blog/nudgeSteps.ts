/**
 * The nudge playground's two step counters, kept pure so they can be tested:
 * the player under the window (six kinds, back from the first lands on the
 * last) and the top banner's three messages (story-style segments on a
 * narrow window: the ones before the current full, the current filling, the
 * rest empty).
 */

/** `i` wrapped into 0 to n - 1, either way round. */
export function wrap(i: number, n: number): number {
  if (!Number.isInteger(n) || n < 1) throw new Error(`wrap: n must be a whole number above 0, got ${n}`);
  return ((i % n) + n) % n;
}

/** Where segment `i` stands against the current one, `at`. */
export type Segment = "done" | "here" | "next";
export function segment(i: number, at: number): Segment {
  return i < at ? "done" : i === at ? "here" : "next";
}

/** A step's place as the player shows it: "02 / 06". */
export function stepCount(i: number, n: number): string {
  const pad = (x: number) => String(x).padStart(2, "0");
  return `${pad(wrap(i, n) + 1)} / ${pad(n)}`;
}
