import { seeded } from "./colour";

type Base = { colour: string; /** Shares of the canvas, 0 to 1. */ x: number; y: number };
/** What a thrown bucket leaves behind. Lengths are for a full-size brush and scale with it. */
export type TMark = Base &
  (
    | { kind: "splat"; radius: number; angle: number; stretch: number; points: number; seed: number }
    | { kind: "dot"; radius: number; angle: number; stretch: number }
    | { kind: "streak"; angle: number; length: number; width: number }
    | { kind: "drip"; length: number; width: number }
  );

/** The canvas a mark lands on: its size in px, and the scale of the paint. */
export type TGround = { width: number; height: number; unit: number };

const TURN = Math.PI * 2;

/** Draw a mark, or the share of it that has landed so far. */
export function drawMark(ctx: CanvasRenderingContext2D, mark: TMark, { width, height, unit }: TGround, grown = 1) {
  ctx.save();
  ctx.translate(mark.x * width, mark.y * height);
  ctx.fillStyle = mark.colour;
  switch (mark.kind) {
    case "splat":
      splat(ctx, mark, mark.radius * unit * grown);
      break;
    case "dot":
      ctx.rotate(mark.angle);
      ctx.beginPath();
      ctx.ellipse(0, 0, mark.radius * mark.stretch * unit, (mark.radius * unit) / Math.sqrt(mark.stretch), 0, 0, TURN);
      ctx.fill();
      break;
    case "streak": {
      const l = mark.length * unit * grown;
      const w = mark.width * unit;
      ctx.rotate(mark.angle);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(l * 0.6, -w * 0.35, l, -w);
      ctx.arc(l, 0, w, -Math.PI / 2, Math.PI / 2);
      ctx.quadraticCurveTo(l * 0.6, w * 0.35, 0, 0);
      ctx.fill();
      break;
    }
    case "drip": {
      const l = mark.length * unit * grown;
      const w = mark.width * unit;
      ctx.beginPath();
      ctx.moveTo(-w, 0);
      ctx.quadraticCurveTo(-w * 0.55, l * 0.3, -w * 0.6, l);
      ctx.arc(0, l, w * 0.78, 2.6, 0.54, true);
      ctx.quadraticCurveTo(w * 0.55, l * 0.3, w, 0);
      ctx.fill();
    }
  }
  ctx.restore();
}

/** A round blot with soft fingers, and a few drops thrown off them. */
function splat(ctx: CanvasRenderingContext2D, mark: Extract<TMark, { kind: "splat" }>, size: number) {
  const next = seeded(mark.seed);
  const n = mark.points;
  const large = n > 16;
  ctx.rotate(mark.angle);
  ctx.scale(mark.stretch, 1 / Math.sqrt(mark.stretch));
  const rim: [number, number][] = [];
  const drops: [number, number, number][] = [];
  for (let i = 0; i < n; i++) {
    const angle = ((i + (next() - 0.5) * 0.7) / n) * TURN;
    const finger = large && i % 3 === 0;
    const far = size * (finger ? 1.06 + next() * next() * 1.1 : large ? 0.76 + next() * 0.14 : 0.82 + next() * 0.3);
    rim.push([Math.cos(angle) * far, Math.sin(angle) * far]);
    if ((finger || (!large && i % 4 === 0)) && next() > 0.35) {
      drops.push([
        Math.cos(angle) * (far + size * (0.12 + next() * 0.5)),
        Math.sin(angle) * (far + size * (0.12 + next() * 0.5)),
        size * (0.05 + next() * 0.1),
      ]);
    }
  }
  const between = (a: [number, number], b: [number, number]): [number, number] => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  ctx.beginPath();
  ctx.moveTo(...between(rim[n - 1], rim[0]));
  rim.forEach((p, i) => ctx.quadraticCurveTo(...p, ...between(p, rim[(i + 1) % n])));
  ctx.fill();
  for (const [x, y, r] of drops) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TURN);
    ctx.fill();
  }
}
