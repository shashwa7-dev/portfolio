import { describe, expect, it } from "vitest";
import { ballsAtRest, frameGravity, poke, type Ball } from "./bubbles";
import { STEP } from "./loop";
import { closeTray, createTray, openTray, settleTray, stepTray, type Tray } from "./tray";

function seeded(seed = 7) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

const DEFS = [36, 30, 18, 18, 18, 18, 18, 18].map((r, i) => ({ id: `b${i}`, r }));
const BOX = { w: 196, h: 368 };
const UPRIGHT = frameGravity(0, { x: 0, y: 0 });

function run(t: Tray, seconds: number, g = UPRIGHT, each?: (balls: Ball[]) => void) {
  for (let i = 0; i < Math.round(seconds / STEP); i++) {
    stepTray(t, STEP, g);
    each?.(t.balls);
  }
}

function expectSettled(t: Tray) {
  const { w, h } = t.box;
  expect(t.balls.length).toBe(8);
  for (const b of t.balls) {
    expect(b.x).toBeGreaterThanOrEqual(b.r - 0.5);
    expect(b.x).toBeLessThanOrEqual(w - b.r + 0.5);
    expect(b.y).toBeGreaterThanOrEqual(b.r - 0.5);
    expect(b.y).toBeLessThanOrEqual(h - b.r + 0.5);
  }
  for (let i = 0; i < t.balls.length; i++)
    for (let j = i + 1; j < t.balls.length; j++) {
      const p = t.balls[i];
      const q = t.balls[j];
      expect(Math.hypot(q.x - p.x, q.y - p.y) - (p.r + q.r)).toBeGreaterThan(-0.5);
    }
}

describe("tray", () => {
  it("opens hidden and empty", () => {
    const t = createTray(BOX);
    expect(t.shown).toBe(false);
    expect(t.balls.length).toBe(0);
  });

  it("drops every bubble in from above", () => {
    const t = createTray(BOX);
    openTray(t, DEFS, seeded());
    expect(t.balls.length).toBe(8);
    expect(new Set(t.balls.map((b) => b.id)).size).toBe(8);
    for (const b of t.balls) {
      expect(b.y + b.r).toBeLessThanOrEqual(0);
      expect(b.inside).toBe(false);
    }
  });

  it("settles them on the floor", () => {
    const t = createTray(BOX);
    openTray(t, DEFS, seeded());
    run(t, 4);
    expectSettled(t);
    expect(ballsAtRest(t.balls, 2)).toBe(true);
    expect(Math.max(...t.balls.map((b) => b.y + b.r))).toBeGreaterThanOrEqual(BOX.h - 0.5);
  });

  it("spawned balls land inside a tilted card", () => {
    const t = createTray(BOX);
    openTray(t, DEFS, seeded());
    run(t, 4, frameGravity(0.35, { x: 0, y: 0 }));
    expectSettled(t);
  });

  it("empties after closing", () => {
    const t = createTray(BOX);
    openTray(t, DEFS, seeded());
    run(t, 4);
    closeTray(t);
    run(t, 2);
    expect(t.balls.length).toBe(0);
  });

  it("reopens mid-fall without duplicates", () => {
    const t = createTray(BOX);
    openTray(t, DEFS, seeded());
    run(t, 4);
    closeTray(t);
    run(t, 0.12);
    openTray(t, DEFS, seeded(3));
    expect(t.balls.length).toBe(8);
    expect(new Set(t.balls.map((b) => b.id)).size).toBe(8);
    run(t, 4);
    expectSettled(t);
    expect(ballsAtRest(t.balls, 2)).toBe(true);
  });

  it("a quick close then open keeps every resting bubble in place", () => {
    const t = createTray(BOX);
    openTray(t, DEFS, seeded());
    run(t, 4);
    closeTray(t);
    run(t, 0.05);
    openTray(t, DEFS, seeded(3));
    expect(t.balls.length).toBe(8);
    expect(new Set(t.balls.map((b) => b.id)).size).toBe(8);
    for (const b of t.balls) expect(b.y).toBeGreaterThan(0);
    run(t, 4);
    expectSettled(t);
    expect(ballsAtRest(t.balls, 2)).toBe(true);
  });

  it("an entered ball never leaves through the ceiling", () => {
    const t = createTray(BOX);
    const rand = seeded(11);
    openTray(t, DEFS, seeded());
    run(t, 4);
    for (let k = 0; k < 5; k++) {
      for (const b of t.balls) poke(b, rand);
      run(t, 0.3, UPRIGHT, (balls) => {
        for (const b of balls) expect(b.y).toBeGreaterThanOrEqual(b.r - 0.5);
      });
    }
  });

  it("settleTray places a shown tray at rest and empties a hidden one", () => {
    const t = createTray(BOX);
    openTray(t, DEFS, seeded());
    settleTray(t, DEFS);
    expectSettled(t);
    expect(ballsAtRest(t.balls, 2)).toBe(true);
    closeTray(t);
    settleTray(t, DEFS);
    expect(t.balls.length).toBe(0);
  });
});
