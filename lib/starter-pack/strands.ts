/**
 * The strap drawn as two thin threads: the lanyard's points offset by plus and
 * minus half the spacing along the local normal, so the threads stay parallel
 * while it swings, then drawn together at the clip, as a cord loop through the
 * clip would be. Pure string building (no DOM) so a test can read the path.
 */
import type { Vec } from "./lanyard";

/** The threads' centre-to-centre spacing and thickness, card units. */
export const STRANDS = { spacing: 6, thickness: 2.5 } as const;

/** How many segments, ending at the clip, over which the two threads close up. */
const CLOSE = 3;

/**
 * One path with both threads as subpaths. Each runs straight from `top` down
 * to the pinned point (drawing only, so no cap shows at the page's top edge),
 * follows the points as smooth curves, and ends at `(endX, endY)`, the top of
 * the clip's body, where the two meet.
 */
export function strandsPath(points: readonly Vec[], top: number, endX: number, endY: number): string {
  const n = points.length - 1;
  const half = STRANDS.spacing / 2;
  let d = "";
  for (let sign = -1; sign <= 1; sign += 2) {
    const x = (i: number) => offset(points, i, n, half * sign, true);
    const y = (i: number) => offset(points, i, n, half * sign, false);
    d += `${d ? " " : ""}M${x(0)} ${Math.min(points[0].y, top)} L${x(0)} ${y(0)}`;
    for (let i = 1; i < n; i++) d += ` Q${x(i)} ${y(i)} ${(x(i) + x(i + 1)) / 2} ${(y(i) + y(i + 1)) / 2}`;
    d += ` L${endX} ${endY}`;
  }
  return d;
}

/** Point `i` moved `amount` along the local normal, narrowing to nothing at the clip. */
function offset(p: readonly Vec[], i: number, n: number, amount: number, wantX: boolean): number {
  const a = p[Math.max(0, i - 1)];
  const b = p[Math.min(n, i + 1)];
  const tx = b.x - a.x;
  const ty = b.y - a.y;
  const len = Math.hypot(tx, ty) || 1;
  const k = (amount * Math.min(1, (n - i) / CLOSE)) / len;
  return wantX ? p[i].x + ty * k * -1 : p[i].y + tx * k;
}
