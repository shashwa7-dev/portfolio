/**
 * The badge's window: bubbles drop in from above when it opens and fall out
 * through an open floor when it closes. Pure: no DOM.
 */
import { BUBBLES, createBalls, hasFallen, spawnBalls, stepBalls, type Ball, type Box } from "./bubbles";
import type { Vec } from "./lanyard";
import { STEP } from "./loop";

export type Tray = { shown: boolean; balls: Ball[]; box: Box };

type Def = { id: string; r: number };

export function createTray(box: { w: number; h: number }): Tray {
  return { shown: false, balls: [], box: { w: box.w, h: box.h, floor: true } };
}

/**
 * Shows the tray. Every ball that has not fallen out yet is kept (a reopen
 * while they were leaving): the floor closes, and `stepBalls` clamps the few
 * that sank below the floor line back onto it, so a quick close-then-open
 * never makes visible bubbles jump. Only bubbles already gone are spawned
 * above the window.
 */
export function openTray(t: Tray, defs: Def[], rand: () => number = Math.random): void {
  t.shown = true;
  t.box.floor = true;
  let n = 0;
  for (const b of t.balls) if (!hasFallen(b, t.box)) t.balls[n++] = b;
  t.balls.length = n;
  const kept = new Set(t.balls.map((b) => b.id));
  t.balls.push(...spawnBalls(defs.filter((d) => !kept.has(d.id)), t.box, rand));
}

/** Hides the tray: the floor opens and the balls fall out. */
export function closeTray(t: Tray): void {
  t.shown = false;
  t.box.floor = false;
}

/** Steps the balls, then removes those that fell out of the open floor. Returns the hit speeds. */
export function stepTray(t: Tray, dt: number, gravity: Vec): number[] {
  const hits = stepBalls(t.balls, t.box, dt, gravity);
  let n = 0;
  for (const b of t.balls) if (!hasFallen(b, t.box)) t.balls[n++] = b;
  t.balls.length = n;
  return hits;
}

/** The final state without animation (reduced motion): resting if shown, empty if hidden. */
export function settleTray(t: Tray, defs: Def[]): void {
  if (!t.shown) {
    t.balls.length = 0;
    return;
  }
  t.box.floor = true;
  t.balls.splice(0, t.balls.length, ...createBalls(defs, t.box));
  const g = { x: 0, y: BUBBLES.gravity };
  for (let i = 0; i < 2400; i++) stepBalls(t.balls, t.box, STEP, g);
}
