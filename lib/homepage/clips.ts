import { CLIP_GAP_MS, CLIP_LEAD_MS } from "@/lib/motionVariants";

/** The stat clips: 7 x 7 dots, 8 units a cell (the layouts follow the mockup's reach, shipped and years). */
export const CLIP = { n: 7, cell: 8, rLit: 2.4, rOff: 1.1 } as const;

/** t: ms after the clip starts. sig: spearmint and pulsing. */
export type ClipDot = { x: number; y: number; t: number; sig: boolean };

const C = 3;

/** Reach: spreading out from one dot, ring by ring, thinner as it goes. */
export function reachClip(): ClipDot[] {
  const keep = [1, 1, 0.75, 0.45];
  let seed = 11;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const dots: ClipDot[] = [];
  for (let y = 0; y < CLIP.n; y++) {
    for (let x = 0; x < CLIP.n; x++) {
      const d = Math.max(Math.abs(x - C), Math.abs(y - C));
      if (d === 0) dots.push({ x, y, t: 0, sig: true });
      else if (rnd() < keep[d]) dots.push({ x, y, t: Math.round(d * 140 + rnd() * 60), sig: false });
    }
  }
  return dots;
}

/** Shipped: eleven boxes, 4 x 3, landing in order; the twelfth sits off the row. */
export function shippedClip(): ClipDot[] {
  const dots: ClipDot[] = [];
  let i = 0;
  for (let y = 1; y <= 5; y += 2) {
    for (let x = 0; x <= 6; x += 2) {
      if (x === 6 && y === 5) continue;
      i++;
      dots.push({ x, y, t: i * 70, sig: false });
    }
  }
  dots.push({ x: 6, y: 5, t: 12 * 70 + 120, sig: true });
  return dots;
}

/** Years: a staircase, one column a year (the last seven at most); the top step is now. */
export function yearsClip(years: number): ClipDot[] {
  const n = Math.min(years, CLIP.n);
  const offset = Math.floor((CLIP.n - n) / 2);
  const extra = n < CLIP.n ? 1 : 0;
  const dots: ClipDot[] = [];
  for (let i = 0; i < n; i++) {
    const h = i + 1 + extra;
    for (let k = 0; k < h; k++) {
      dots.push({ x: offset + i, y: CLIP.n - 1 - k, t: i * 160 + k * 40, sig: i === n - 1 && k === h - 1 });
    }
  }
  return dots;
}

/** When the clip at `index` starts, in ms from the intro. */
export function clipStart(index: number): number {
  return CLIP_LEAD_MS + index * CLIP_GAP_MS;
}
