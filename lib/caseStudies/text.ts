/** Splits copy on its one piece of markup: `**word**` is strong. */
export function splitStrong(text: string): { text: string; strong: boolean }[] {
  return text
    .split("**")
    .map((run, i) => ({ text: run, strong: i % 2 === 1 }))
    .filter((run) => run.text !== "");
}

const STEP = 5;

/**
 * Where an arrow key moves the comparison slider, or null for a key the
 * browser should handle. The input's own step is fine enough to drag
 * smoothly, which would make an arrow press invisible.
 */
export function nudge(at: number, key: string): number | null {
  if (key === "ArrowRight" || key === "ArrowUp") return Math.min(100, at + STEP);
  if (key === "ArrowLeft" || key === "ArrowDown") return Math.max(0, at - STEP);
  return null;
}
