import { describe, expect, it } from "vitest";
import { isDark, mix, seeded } from "./colour";
import { planToss, type TPiece } from "./toss";
import { PAINTS } from "./paints";

const ground = { width: 1000, height: 800, unit: 1 };
const from = { x: 400, y: 300 };
const toss = (x: number, y: number) => planToss({ from, velocity: { x, y }, colour: "#f4b400", ground, random: seeded(3) });
const marks = (pieces: TPiece[], kind: string) => pieces.flatMap((p) => ("mark" in p && p.mark.kind === kind ? [p.mark] : []));
const main = (pieces: TPiece[]) => marks(pieces, "splat").find((m) => m.kind === "splat" && m.points === 33)!;

describe("colour", () => {
  it("keeps the six paints light enough for ink words, and spots a dark one", () => {
    for (const { colour } of PAINTS) expect(isDark(colour), colour).toBe(false);
    expect(isDark("#7a55c7")).toBe(true);
    expect(isDark("#000000")).toBe(true);
  });
  it("mixes towards white and black", () => {
    expect(mix("#808080", 1)).toBe("rgb(255 255 255)");
    expect(mix("#808080", -1)).toBe("rgb(0 0 0)");
  });
  it("repeats itself for one seed", () => {
    const [a, b] = [seeded(7), seeded(7)];
    expect([a(), a(), a()]).toEqual([b(), b(), b()]);
  });
});

describe("a thrown bucket", () => {
  it("pours just below when it is let go without a swing", () => {
    const pieces = toss(40, 0);
    expect(marks(pieces, "streak")).toHaveLength(0);
    expect(main(pieces).x).toBeCloseTo(0.4);
    expect(main(pieces).y).toBeCloseTo(330 / 800);
  });
  it("goes where it was swung, with streaks", () => {
    expect(marks(toss(-1500, 0), "streak").length).toBeGreaterThan(5);
    expect(main(toss(-1500, 0)).x).toBeLessThan(0.3);
    expect(main(toss(1500, 0)).x).toBeGreaterThan(0.5);
    expect(main(toss(0, -1500)).y).toBeLessThan(300 / 800);
  });
  it("goes further the faster it is, up to half the canvas", () => {
    expect(main(toss(2000, 0)).x).toBeGreaterThan(main(toss(600, 0)).x);
    expect(main(toss(90000, 0)).x).toBeCloseTo(0.9);
  });
  it("lands inside the canvas when thrown at an edge", () => {
    for (const [x, y] of [[9000, 0], [-9000, 0], [0, 9000], [0, -9000], [9000, -9000]]) {
      const at = main(planToss({ from: { x: 950, y: 100 }, velocity: { x, y }, colour: "#f4b400", ground, random: seeded(3) }));
      expect(at.x, `${x},${y}`).toBeGreaterThan(0);
      expect(at.x, `${x},${y}`).toBeLessThan(1);
      expect(at.y, `${x},${y}`).toBeGreaterThan(0);
      expect(at.y, `${x},${y}`).toBeLessThan(1);
    }
  });
  it("leaves drips", () => {
    expect(marks(toss(900, 200), "drip").length).toBeGreaterThanOrEqual(5);
  });
});
