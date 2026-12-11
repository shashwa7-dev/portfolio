import { describe, expect, it } from "vitest";
import { CLIP, clipStart, reachClip, shippedClip, yearsClip, type ClipDot } from "./clips";

const clips: [string, ClipDot[]][] = [
  ["reach", reachClip()],
  ["shipped", shippedClip()],
  ["years 1", yearsClip(1)],
  ["years 5", yearsClip(5)],
  ["years 7", yearsClip(7)],
  ["years 9", yearsClip(9)],
];

const at = (dots: ClipDot[], x: number, y: number) => dots.find((d) => d.x === x && d.y === y);

describe("dot clips", () => {
  it.each(clips)("%s: integer cells in 0..6, none shared", (_name, dots) => {
    const seen = new Set<string>();
    for (const d of dots) {
      expect(Number.isInteger(d.x) && Number.isInteger(d.y)).toBe(true);
      expect(d.x).toBeGreaterThanOrEqual(0);
      expect(d.x).toBeLessThan(CLIP.n);
      expect(d.y).toBeGreaterThanOrEqual(0);
      expect(d.y).toBeLessThan(CLIP.n);
      const k = `${d.x},${d.y}`;
      expect(seen.has(k)).toBe(false);
      seen.add(k);
    }
  });

  it("reach: one sig dot at the centre, ring one full, ring-banded delays", () => {
    const dots = reachClip();
    expect(dots.filter((d) => d.sig)).toEqual([{ x: 3, y: 3, t: 0, sig: true }]);
    for (let y = 2; y <= 4; y++) for (let x = 2; x <= 4; x++) expect(at(dots, x, y)).toBeDefined();
    expect(reachClip()).toEqual(dots);
    for (const d of dots) {
      if (d.x === 3 && d.y === 3) continue;
      const c = Math.max(Math.abs(d.x - 3), Math.abs(d.y - 3));
      expect(d.t).toBeGreaterThanOrEqual(140 * c);
      expect(d.t).toBeLessThan(140 * c + 60);
    }
  });

  it("shipped: eleven boxes in row-major order, then the sig twelfth", () => {
    const dots = shippedClip();
    expect(dots).toHaveLength(12);
    const rest = dots.slice(0, 11);
    rest.forEach((d, i) => {
      expect(d.sig).toBe(false);
      expect([0, 2, 4, 6]).toContain(d.x);
      expect([1, 3, 5]).toContain(d.y);
      expect(d.t).toBe((i + 1) * 70);
    });
    expect(rest.some((d) => d.x === 6 && d.y === 5)).toBe(false);
    expect(dots[11]).toEqual({ x: 6, y: 5, t: 960, sig: true });
  });

  it("years 5: a staircase of five columns, top of the last is sig", () => {
    const dots = yearsClip(5);
    for (let i = 0; i < 5; i++) {
      const col = dots.filter((d) => d.x === i + 1);
      expect(col).toHaveLength(i + 2);
      for (let k = 0; k < i + 2; k++) {
        expect(at(dots, i + 1, 6 - k)).toMatchObject({ t: i * 160 + k * 40 });
      }
    }
    expect(dots.filter((d) => d.sig)).toEqual([{ x: 5, y: 6 - 5, t: 4 * 160 + 5 * 40, sig: true }]);
  });

  it("years 7 and more fill seven columns, the last seven years", () => {
    const dots = yearsClip(7);
    for (let i = 0; i < 7; i++) expect(dots.filter((d) => d.x === i)).toHaveLength(i + 1);
    expect(yearsClip(9)).toEqual(dots);
  });

  it("years 1: one column in the middle, two dots, top sig", () => {
    const dots = yearsClip(1);
    expect(dots).toHaveLength(2);
    expect(dots.every((d) => d.x === 3)).toBe(true);
    expect(dots.filter((d) => d.sig)).toEqual([{ x: 3, y: 5, t: 40, sig: true }]);
  });

  it("clipStart", () => {
    expect(clipStart(0)).toBe(300);
    expect(clipStart(2)).toBe(820);
  });
});
