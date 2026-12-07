import { describe, expect, it } from "vitest";
import { CARD } from "./layout";
import { FOIL_LAYER, FOIL_REACH, GLINT_REACH, MARK, foilMoved, foilShift } from "./holo";

const covers = (s: { x: number; y: number }, r: { x: number; y: number; w: number; h: number }) =>
  FOIL_LAYER.x + s.x <= r.x &&
  FOIL_LAYER.y + s.y <= r.y &&
  FOIL_LAYER.x + FOIL_LAYER.w + s.x >= r.x + r.w &&
  FOIL_LAYER.y + FOIL_LAYER.h + s.y >= r.y + r.h;

describe("holo foil", () => {
  it("sits centred on the strip at rest", () => {
    expect(foilShift(0, 0, 0)).toEqual({ x: 0, y: 0, glint: 0 });
    expect(FOIL_LAYER.x + FOIL_LAYER.w / 2).toBe(CARD.strip / 2);
    expect(FOIL_LAYER.y + FOIL_LAYER.h / 2).toBe(CARD.h / 2);
  });

  it("slides with the swing, the glint at a third of the rate", () => {
    const s = foilShift(0.1, 0, 0);
    expect(s.x).toBeCloseTo(52.8);
    expect(s.y).toBeCloseTo(26.4);
    expect(s.glint).toBeCloseTo(17.6);
    expect(foilShift(-0.1, 0, 0).x).toBeCloseTo(-52.8);
  });

  it("slides with the mouse tilt", () => {
    expect(foilShift(0, 0.25, 0).x).toBeCloseTo(96);
    expect(foilShift(0, 0, 0.5)).toMatchObject({ x: expect.closeTo(72), y: expect.closeTo(76) });
  });

  it("never runs off the strip or the mark, however hard it is swung", () => {
    for (const sign of [1, -1]) {
      const s = foilShift(sign * 3, sign * 0.5, sign * 0.5);
      expect(Math.abs(s.x)).toBe(FOIL_REACH);
      expect(Math.abs(s.y)).toBe(FOIL_REACH);
      expect(Math.abs(s.glint)).toBe(GLINT_REACH);
      expect(covers(s, { x: 0, y: 0, w: CARD.strip, h: CARD.h })).toBe(true);
      expect(covers(s, { x: MARK.x, y: MARK.y, w: MARK.size, h: MARK.size })).toBe(true);
    }
  });

  it("centres the mark on the strip", () => {
    expect(MARK.x * 2 + MARK.size).toBe(CARD.strip);
  });

  it("reports a move only past 0.05 units", () => {
    const a = { x: 10, y: 10, glint: 3 };
    expect(foilMoved(a, { x: 10.04, y: 10, glint: 3 })).toBe(false);
    expect(foilMoved(a, { x: 10, y: 10, glint: 3.05 })).toBe(true);
  });
});
