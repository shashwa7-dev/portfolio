import { mix, seeded } from "./colour";

type Point = { x: number; y: number };
type Hair = Point & { width: number; colour: string; /** Runs out of paint after this many px. */ dry: number; path: Path2D };

const HAIRS = 46;
/** A long stroke is baked every so often, so no path grows without end. */
const BAKE_EVERY = 260;

function hairs(seed: number, size: number, colour: string): Hair[] {
  const next = seeded(seed);
  const reach = size / 2;
  return Array.from({ length: HAIRS }, () => {
    const angle = next() * Math.PI * 2;
    const from = Math.sqrt(next()) * reach;
    const edge = from / reach;
    return {
      x: Math.cos(angle) * from,
      y: Math.sin(angle) * from,
      width: edge > 0.8 ? 1 + next() * 2.5 : reach * (0.2 + next() * 0.25),
      colour: mix(colour, (next() - 0.55) * 0.2),
      dry: edge > 0.72 ? 80 + next() * 700 : Infinity,
      path: new Path2D(),
    };
  }).sort((a, b) => b.width - a.width);
}

/**
 * One brushstroke. Every hair is a single unbroken path, or the paint looks
 * stitched together. Points are kept as shares of the canvas (0 to 1), so a
 * resize can draw the stroke again in place.
 */
export class Stroke {
  readonly points: [number, number][] = [];
  private hairs: Hair[] | null = null;
  private last: Point = { x: 0, y: 0 };
  private length = 0;
  private since = 0;

  constructor(readonly colour: string, readonly seed: number) {}

  /** Move the brush to x, y (px). `bake` is where finished paint goes. */
  add(x: number, y: number, size: number, width: number, height: number, bake: CanvasRenderingContext2D) {
    this.points.push([x / width, y / height]);
    const to = { x, y };
    if (!this.hairs) {
      this.hairs = hairs(this.seed, size, this.colour);
      this.last = to;
      this.lift(to);
      return;
    }
    const from = this.last;
    if (from.x === x && from.y === y) return;
    const middle = { x: (from.x + x) / 2, y: (from.y + y) / 2 };
    this.length += Math.hypot(x - from.x, y - from.y);
    for (const hair of this.hairs) {
      if (this.length < hair.dry) hair.path.quadraticCurveTo(from.x + hair.x, from.y + hair.y, middle.x + hair.x, middle.y + hair.y);
    }
    this.last = to;
    if (++this.since > BAKE_EVERY) {
      this.draw(bake);
      this.lift(middle);
    }
  }

  draw(ctx: CanvasRenderingContext2D) {
    ctx.lineCap = ctx.lineJoin = "round";
    for (const hair of this.hairs ?? []) {
      ctx.strokeStyle = hair.colour;
      ctx.lineWidth = hair.width;
      ctx.stroke(hair.path);
    }
  }

  /** The same stroke for a canvas of another size. */
  redraw(size: number, width: number, height: number, bake: CanvasRenderingContext2D): Stroke {
    const copy = new Stroke(this.colour, this.seed);
    for (const [x, y] of this.points) copy.add(x * width, y * height, size, width, height, bake);
    return copy;
  }

  private lift(at: Point) {
    for (const hair of this.hairs ?? []) {
      hair.path = new Path2D();
      if (this.length >= hair.dry) continue;
      hair.path.moveTo(at.x + hair.x, at.y + hair.y);
      hair.path.lineTo(at.x + hair.x + 0.1, at.y + hair.y);
    }
    this.since = 0;
  }
}
