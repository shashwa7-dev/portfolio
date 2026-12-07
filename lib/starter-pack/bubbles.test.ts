import { describe, expect, it } from "vitest";
import { ballsAtRest, CLACK_MIN_SPEED, createBalls, frameGravity, hasFallen, poke, spawnBalls, stepBalls, type Ball, type Box } from "./bubbles";
import { STEP } from "./loop";

/** Deterministic stand-in for Math.random. */
function seeded(seed = 7) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

const ball = (id: string, r: number, x: number, y: number, vx = 0, vy = 0): Ball => ({
  id, r, m: r * r, x, y, vx, vy, angle: 0, spin: 0, squash: 0, inside: true,
});

describe("bubbles", () => {
  it("uses plain gravity in an upright frame", () => {
    expect(frameGravity(0, { x: 0, y: 0 })).toEqual({ x: 0, y: 1500 });
  });

  it("turns gravity sideways when the card is turned a quarter", () => {
    const g = frameGravity(Math.PI / 2, { x: 0, y: 0 });
    expect(Math.abs(g.x - 1500)).toBeLessThan(1e-9);
    expect(Math.abs(g.y)).toBeLessThan(1e-9);
  });

  it("stays in the box and never overlaps, even when poked", () => {
    const radii = [40, 34, 20, 19, 20, 19, 20, 19];
    const box: Box = { w: 208, h: 136 };
    const rand = seeded();
    const balls = createBalls(radii.map((r, i) => ({ id: `b${i}`, r })), box);
    let minGap = Infinity;
    for (let i = 0; i < 120 * 12; i++) {
      if (i > 0 && i % 480 === 0) poke(balls[(i / 480) % balls.length], rand);
      stepBalls(balls, box, STEP, frameGravity(0, { x: 0, y: 0 }));
      if (i < 600) continue;
      for (const b of balls) {
        expect(b.x).toBeGreaterThanOrEqual(b.r - 1);
        expect(b.x).toBeLessThanOrEqual(box.w - b.r + 1);
        expect(b.y).toBeGreaterThanOrEqual(b.r - 1);
        expect(b.y).toBeLessThanOrEqual(box.h - b.r + 1);
      }
      for (let a = 0; a < balls.length; a++)
        for (let c = a + 1; c < balls.length; c++) {
          const p = balls[a];
          const q = balls[c];
          minGap = Math.min(minGap, Math.hypot(q.x - p.x, q.y - p.y) - (p.r + q.r));
        }
    }
    expect(minGap).toBeGreaterThan(-0.5);
  });

  it("settles on the floor", () => {
    const box: Box = { w: 100, h: 100 };
    const balls = [ball("a", 15, 50, 20)];
    for (let i = 0; i < 2400; i++) stepBalls(balls, box, STEP, frameGravity(0, { x: 0, y: 0 }));
    expect(Math.abs(balls[0].y - 85)).toBeLessThan(0.5);
    expect(ballsAtRest(balls)).toBe(true);
  });

  it("moves a light ball more than a heavy one in a collision", () => {
    const box: Box = { w: 1000, h: 1000 };
    const small = ball("s", 10, 400, 500, 200, 0);
    const big = ball("b", 30, 450, 500, -200, 0);
    const balls = [small, big];
    for (let i = 0; i < 20; i++) stepBalls(balls, box, STEP, { x: 0, y: 0 });
    expect(Math.abs(small.vx - 200)).toBeGreaterThan(Math.abs(big.vx + 200));
  });

  it("rolls without slipping on the floor", () => {
    const box: Box = { w: 100000, h: 100 };
    const b = ball("r", 15, 100, 85, 200, 0);
    for (let i = 0; i < 600; i++) stepBalls([b], box, STEP, frameGravity(0, { x: 0, y: 0 }));
    expect(Math.abs(b.spin * b.r - b.vx)).toBeLessThan(5);
  });

  it("comes fully to rest, so the animation loop can sleep", () => {
    const box: Box = { w: 208, h: 136 };
    const balls = createBalls([40, 34, 20, 19, 20, 19, 20, 19].map((r, i) => ({ id: `b${i}`, r })), box);
    for (let i = 0; i < 120 * 20; i++) stepBalls(balls, box, STEP, frameGravity(0, { x: 0, y: 0 }));
    expect(ballsAtRest(balls)).toBe(true);
  });
});

describe("clack impacts", () => {
  it("reports a head-on hit with its closing speed", () => {
    const box: Box = { w: 1000, h: 1000 };
    const balls = [ball("a", 15, 400, 500, 200, 0), ball("b", 15, 440, 500, -200, 0)];
    let hits: number[] = [];
    for (let i = 0; i < 20 && hits.length === 0; i++) hits = stepBalls(balls, box, STEP, { x: 0, y: 0 });
    expect(hits).toHaveLength(1);
    expect(hits[0]).toBeGreaterThan(350);
    expect(hits[0]).toBeLessThan(450);
  });

  it("stays quiet while the bubbles rest in a gently swaying card", () => {
    const box: Box = { w: 208, h: 136 };
    const balls = createBalls([40, 34, 20, 19, 20, 19, 20, 19].map((r, i) => ({ id: `b${i}`, r })), box);
    for (let i = 0; i < 120 * 15; i++) stepBalls(balls, box, STEP, frameGravity(0, { x: 0, y: 0 }));
    let loud = 0;
    for (let i = 0; i < 120 * 30; i++) {
      const t = i * STEP;
      // About the breeze's sway: a few degrees, a few seconds a cycle.
      const g = frameGravity(0.08 * Math.sin((2 * Math.PI * t) / 3.4), { x: 0, y: 0 });
      loud += stepBalls(balls, box, STEP, g).filter((v) => v >= CLACK_MIN_SPEED).length;
    }
    expect(loud).toBe(0);
  });

  it("a spawned ball falls in through the top", () => {
    const box: Box = { w: 196, h: 368 };
    const balls = spawnBalls([{ id: "a", r: 18 }], box, seeded());
    expect(balls[0].y + balls[0].r).toBeLessThanOrEqual(0);
    expect(balls[0].inside).toBe(false);
    for (let i = 0; i < 360; i++) stepBalls(balls, box, STEP, frameGravity(0, { x: 0, y: 0 }));
    expect(balls[0].inside).toBe(true);
    expect(balls[0].y).toBeGreaterThanOrEqual(18);
    expect(balls[0].y).toBeLessThanOrEqual(box.h - 18);
  });

  it("an open floor lets balls fall through", () => {
    const box: Box = { w: 196, h: 368, floor: false };
    const balls = [ball("a", 18, 98, 340)];
    for (let i = 0; i < 120; i++) stepBalls(balls, box, STEP, frameGravity(0, { x: 0, y: 0 }));
    expect(hasFallen(balls[0], box)).toBe(true);
  });
});
