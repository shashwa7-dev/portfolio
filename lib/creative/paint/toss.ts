import { mix } from "./colour";
import type { TGround, TMark } from "./marks";

type Point = { x: number; y: number };

/** One piece of a throw: how it travels, and the mark it leaves. Times in ms. */
export type TPiece = { wait: number; duration: number } & (
  | { travel: "fly"; from: Point; mark: TMark; radius: number }
  | { travel: "grow"; mark: TMark }
  /** Paint in the air that joins the main splat, so it leaves no mark of its own. */
  | { travel: "blob"; from: Point; to: Point; colour: string; radius: number; angle: number }
);

/** Slower than this (px/s) is a pour, not a throw. */
export const POUR_BELOW = 220;

/** How far paint can go along one axis before it is at the canvas's edge (px). */
function room(start: number, step: number, size: number): number {
  if (Math.abs(step) < 0.01) return Infinity;
  const edge = step > 0 ? size * 0.94 : size * 0.06;
  return Math.max(0, (edge - start) / step);
}

/**
 * Everything a bucket let go at `from` (px), moving at `velocity` (px/s),
 * leaves on the ground: a main splat, streaks along the way, loose drops and
 * drips. A still bucket pours straight down.
 */
export function planToss({ from, velocity, colour, ground, random = Math.random }: {
  from: Point;
  velocity: Point;
  colour: string;
  ground: TGround;
  random?: () => number;
}): TPiece[] {
  const { width, height, unit } = ground;
  const speed = Math.hypot(velocity.x, velocity.y);
  const pour = speed < POUR_BELOW;
  const angle = pour ? Math.PI / 2 : Math.atan2(velocity.y, velocity.x);
  const swing = pour ? 0 : Math.min(70 + speed * 0.15, width * 0.5);
  // A throw at an edge lands just inside it, never out of sight.
  const reach = Math.min(swing, room(from.x, Math.cos(angle), width), room(from.y, Math.sin(angle), height));
  const hit = {
    x: from.x + Math.cos(angle) * reach,
    y: from.y + Math.sin(angle) * reach + reach * 0.1 + (pour ? 30 * unit : 0),
  };
  const seed = () => 1 + Math.floor(random() * 1e6);
  const tone = () => (random() < 0.8 ? colour : mix(colour, (random() - 0.6) * 0.16));
  const at = (x: number, y: number) => ({ x: x / width, y: y / height });
  const lands = pour ? 120 : 140 + reach * 0.5;
  const pieces: TPiece[] = [];

  for (let i = 0; i < 14; i++) {
    const to = { x: hit.x + (random() - 0.5) * 60 * unit, y: hit.y + (random() - 0.5) * 60 * unit };
    pieces.push({ travel: "blob", from, to, colour, radius: 12 + random() * 20, angle, wait: i * 7, duration: lands });
  }
  const main = pour ? 66 : 60 + Math.min(speed / 70, 30);
  const stretch = pour ? 1 : 1 + Math.min(speed / 3200, 0.6);
  pieces.push({
    travel: "grow",
    mark: { kind: "splat", colour, ...at(hit.x, hit.y), radius: main, angle: pour ? 0 : angle, stretch, points: 33, seed: seed() },
    wait: lands * 0.82,
    duration: 130,
  });

  for (let i = 0; !pour && i < 11; i++) {
    const along = 0.12 + random() * 0.45;
    const turn = angle + (random() - 0.5) * 0.42;
    const x = from.x + Math.cos(turn) * reach * along;
    const y = from.y + Math.sin(turn) * reach * along + reach * 0.05;
    pieces.push({
      travel: "grow",
      mark: { kind: "streak", colour: tone(), ...at(x, y), angle: turn, length: (reach * (0.5 + random() * 0.75)) / unit, width: 2 + random() * random() * 9 },
      wait: 40 + along * lands,
      duration: 170,
    });
  }

  for (let i = 0; i < 40; i++) {
    const turn = pour ? random() * Math.PI * 2 : angle + (random() + random() + random() - 1.5) * 0.62;
    const far = pour ? (50 + random() * random() * 190) * unit : reach * (0.35 + random() * 1.15);
    const start = pour ? hit : from;
    const x = start.x + Math.cos(turn) * far;
    const y = start.y + Math.sin(turn) * far + reach * 0.1;
    const radius = 2 + random() ** 3 * 19;
    const big = radius > 9;
    const mark: TMark = big
      ? { kind: "splat", colour: tone(), ...at(x, y), radius: radius * 0.9, angle: turn, stretch: pour ? 1.05 : 1.35, points: 12, seed: seed() }
      : { kind: "dot", colour: tone(), ...at(x, y), radius, angle: turn, stretch: 1 + random() * (pour ? 0.3 : 0.9) };
    pieces.push({ travel: "fly", from, mark, radius: big ? radius * 0.5 : radius, wait: random() * 50, duration: 140 + far * 0.5 });
  }

  const drips = 5 + Math.floor(random() * 3);
  for (let i = 0; i < drips; i++) {
    const x = hit.x + (i / (drips - 1) - 0.5) * main * 1.5 * unit * stretch;
    const length = 50 + random() * random() * 230;
    pieces.push({
      travel: "grow",
      mark: { kind: "drip", colour, ...at(x, hit.y + main * 0.2 * unit), length, width: 3 + random() * 4.5 },
      wait: lands + 90 + random() * 260,
      duration: 700 + length * 5,
    });
  }
  return pieces;
}
