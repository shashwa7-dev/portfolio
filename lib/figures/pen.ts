import * as G from "@/lib/iso/lathe.mjs";
import * as T from "@/lib/iso/tube.mjs";
import * as k from "@/lib/iso/kit";

/**
 * The drawing tools the case study figures share, bound to one camera. World
 * units: x runs right and down the screen, y left and down, z up.
 *
 * Parts that move carry every step's pose themselves, as `--p0`, `--p1` and so
 * on, and Figure.module.css picks the one for the current step. So the
 * browser gets finished paths and no geometry code.
 */
export type P3 = [number, number, number];
type Projection = ReturnType<typeof k.fitProjection>;
type Style = Parameters<typeof k.solidSvg>[1];
type Box = Style & { r?: number; steps?: number; bevel?: number };
/** Maps a face's own (u, v) to the world, so one drawing fits any face. */
export type Plane = (u: number, v: number) => P3;

export const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const px = (n: number) => `${Math.round(n * 100) / 100}px`;

/** Fits the world box `[x, y, width, depth, bottom, top]` into the drawing. */
export function camera(box: [number, number, number, number, number, number], width: number, height: number, azimuth: number, elevation: number) {
  const [x, y, w, d, low, high] = box;
  return k.fitProjection(k.boxCorners({ x, y, w, d, r: 0 }, low, high), width, height, { pad: 20, azimuth, elevation });
}

export function pen(P: Projection) {
  const at = (p: P3) => k.iso(p, P);
  const path = (pts: P3[], closed = true) => k.pathOf(pts.map(at), closed);
  const solid = (paths: Parameters<typeof k.solidSvg>[0], style: Style = {}) => k.solidSvg(paths, { tone: "mid", ...style });
  const line = (d: string, tone: k.Tone = "lo", free?: boolean) => k.lineSvg(d, { tone, free });
  const stroke = (pts: P3[], tone: k.Tone = "lo", free?: boolean) => line(path(pts, false), tone, free);
  const dots = (pts: P3[], size = 0.8, tone: k.Tone = "mid") => k.dotsSvg(pts.map(at), { size, tone });

  const box = (x: number, y: number, w: number, d: number, z: number, h: number, { r = 1.2, steps = 3, bevel = 0.5, ...style }: Box = {}) =>
    solid(k.slabOf({ x, y, w, d, r }, z, h, P, steps, bevel), style);
  const cyl = (x: number, y: number, r: number, z: number, h: number, { steps = 36, bevel = 0, ...style }: Box = {}) =>
    solid(k.cylinder(x, y, r, z, h, P, steps, bevel), style);
  const inset = (x: number, y: number, w: number, d: number, r: number, z: number, tone: k.Tone = "faint") =>
    line(k.planOutline({ x, y, w, d, r }, z, P), tone);
  const ring = (x: number, y: number, r: number, z: number, tone: k.Tone = "lo") => line(k.ring(x, y, r, z, P, Math.max(16, Math.round(r * 3))), tone);

  /** A screw head: a ring and its slot. */
  const screws = (pts: P3[]) => pts.map(([x, y, z]) => ring(x, y, 1.5, z) + stroke([[x - 1.06, y - 1.06, z], [x + 1.06, y + 1.06, z]])).join("");
  const knob = (x: number, y: number, r: number, z: number, h: number) =>
    cyl(x, y, r + 1, z, 1, { tone: "lo" }) +
    cyl(x, y, r, z + 1, h, { tone: "hi" }) +
    line(k.knurl(x, y, r, z + 1, z + 1 + h, Math.round(r * 6), P)) +
    stroke([[x, y, z + 1 + h], [x + r * 0.72, y - r * 0.5, z + 1 + h]], "hi", true) +
    dots([[x, y, z + 1 + h]], 0.8, "hi");
  /** The round button every figure's reader would press. */
  const button = (x: number, y: number, r: number, z: number, h: number) =>
    ring(x, y, r + 3, z, "lo") + cyl(x, y, r + 1.4, z, 1.2, { steps: 48 }) + cyl(x, y, r, z + 1.2, h, { steps: 48, bevel: 0.9, tone: "hi" });

  const onY = (y: number): Plane => (u, v) => [u, y, v];
  const onX = (x: number): Plane => (u, v) => [x, u, v];
  const onZ = (z: number): Plane => (u, v) => [u, v, z];
  const rect = (plane: Plane, u: number, v: number, w: number, h: number): P3[] => [plane(u, v), plane(u + w, v), plane(u + w, v + h), plane(u, v + h)];
  const face = (pts: P3[], cls = "f-recess") => `<path class="${cls}" d="${path(pts)}"/>`;
  /** A window sunk into a face that looks left (+y): its two far walls show. */
  const sunk = (x: number, z: number, w: number, h: number, y: number, depth = 2.4, cls = "f-recess") => {
    const back = rect(onY(y - depth), x, z, w, h), front = rect(onY(y), x, z, w, h);
    return (
      `<clipPath id="ID-${[x, z, y].map((n) => Math.round(n * 10)).join("_").replace(/-/g, "m")}"><path d="${path(front)}"/></clipPath>` +
      face(front, "f-wall") +
      `<g clip-path="url(#ID-${[x, z, y].map((n) => Math.round(n * 10)).join("_").replace(/-/g, "m")})">${face([front[0], front[1], back[1], back[0]], "f-floor")}${face(back, cls)}</g>` +
      `<path class="f-rim" d="${path(front)}"/>`
    );
  };
  /** The mark for "a picture": hills and a sun, in a w by h field. */
  const picture = (plane: Plane, u: number, v: number, w: number, h: number, tone: k.Tone = "mid") => {
    const p = (a: number, b: number) => plane(u + a * w, v + b * h);
    const sun = range(20).map((i) => plane(u + 0.74 * w + Math.cos((i / 20) * Math.PI * 2) * Math.min(w, h) * 0.1, v + 0.72 * h + Math.sin((i / 20) * Math.PI * 2) * Math.min(w, h) * 0.1));
    return stroke([p(0, 0.12), p(0.3, 0.56), p(0.48, 0.3), p(0.62, 0.48), p(1, 0.08)], tone) + line(path(sun), tone);
  };

  const base = (x: number, y: number, w: number, d: number, h = 10) => {
    const plan = { x, y, w, d, r: 8 };
    const feet = k.corners(plan, 18).sort((a, b) => k.depthOf([a[0], a[1], 0], P) - k.depthOf([b[0], b[1], 0], P));
    const out = [`<path class="iso-halo" d="${k.haloOf(plan, -h - 5, h, P)}"/>`];
    for (const [fx, fy] of feet) out.push(cyl(fx, fy, 7, -h - 5, 1.6, { tone: "lo", steps: 28 }), cyl(fx, fy, 5.4, -h - 3.4, 3.4, { steps: 28 }));
    out.push(solid(k.slabOf(plan, -h, h, P, 8, 1.6)), line(k.planOutline(k.insetPlan(plan, 5), 0, P)));
    out.push(line(k.sideSeam(plan, -h + 2.4, P, 8), "faint"), screws(k.corners(plan, 11).map(([a, b]): P3 => [a, b, 0])));
    return out.join("");
  };
  /** A small maker's plate: three rules stand for its print. */
  const label = (x: number, y: number, w: number, d: number, z: number) =>
    box(x, y, w, d, z, 0.8, { r: 1, bevel: 0 }) +
    [0.3, 0.5, 0.7].map((v, i) => stroke([[x + 4, y + d * v, z + 0.8], [x + w * [0.8, 0.62, 0.72][i], y + d * v, z + 0.8]], "lo", true)).join("") +
    dots([[x + 1.8, y + d / 2, z + 0.8], [x + w - 1.8, y + d / 2, z + 0.8]], 0.5);
  /** A dial on a round case, its needle turned by step (degrees). */
  const gauge = (x: number, y: number, r: number, z: number, turns: number[], body = 6) => {
    const top = z + body, t = k.radialTicks(x, y, r - 2.6, 40, 5, top, r > 12 ? [1.4, 3] : [1, 2], P);
    const needle = `<g transform="${k.topMatrix([x, y], top + 0.1, P)}">${move(turns.map((a) => `rotate(${a}deg)`), `<path class="f-needle" d="M0 ${-r * 0.18}L0 ${r - 5}"/>`)}</g>`;
    return (
      cyl(x, y, r + 1.6, z, 1.4, { steps: 56 }) +
      cyl(x, y, r, z + 1.4, body - 1.4, { tone: "hi", crease: "lo", steps: 56, bevel: 0.6 }) +
      line(k.knurl(x, y, r, top - 2.6, top, Math.round(r * 4), P, 0.3)) +
      ring(x, y, r - 1.8, top) + line(t.minor) + line(t.major, "mid") + needle + cyl(x, y, 1.5, top, 1, { steps: 16 })
    );
  };

  const move = (poses: string[], body: string, waits: number[] = []) =>
    `<g class="f-move" style="${poses.map((p, i) => `--p${i}:${p}`).join(";")}${waits.map((s, i) => (s ? `;--w${i}:${s}s` : "")).join("")}">${body}</g>`;
  const shift = (by: P3) => {
    const [x, y] = k.axisVector(P, by);
    return `translate(${px(x)},${px(y)})`;
  };
  /** A part that stands somewhere else at each step. `waits` delays a step's move, in seconds. */
  const pose = (by: P3[], body: string, waits?: number[]) => move(by.map(shift), body, waits);
  const show = (steps: number[], body: string, wait = 0) => `<g class="f-show" data-on="${steps.join(" ")}"${wait ? ` style="--wait-show:${wait}s"` : ""}>${body}</g>`;
  /** Takes the accent at these steps: `solid` fills a part, `tint` washes it, `ink` colours lines only. */
  const lit = (steps: number[], body: string, kind: "solid" | "tint" | "ink" = "solid", wait = 0) =>
    `<g class="f-lit" data-kind="${kind}" data-on="${steps.join(" ")}"${wait ? ` style="--wait-lit:${wait}s"` : ""}>${body}</g>`;
  const clip = (id: string, pts: P3[], body: string) => `<clipPath id="ID-${id}"><path d="${path(pts)}"/></clipPath><g clip-path="url(#ID-${id})">${body}</g>`;

  /** A pipe through corners, rounded, as solid chunks. */
  const pipe = (points: P3[], r: number, bend = r * 3) =>
    T.tubePieces(G.fillet(points, bend, 7, { P: P as never, tube: r }), r, P, { maxLength: 400 }).map((piece: unknown) => T.tubeSvg(piece as never, { tone: "mid" })).join("");
  /** A short drum along x: collars, shafts, glands. */
  const drum = (x: number, y: number, z: number, length: number, r: number, style: Style = {}) => solid(G.disc(0, length, r, G.frameAlong([x, y, z], [1, 0, 0]), P), style);
  /** The same along y: rollers. */
  const bar = (x: number, y: number, z: number, length: number, r: number, style: Style = {}) => solid(G.disc(0, length, r, G.frameAlong([x, y, z], [0, 1, 0]), P), style);

  /**
   * Travels through these offsets when one of `steps` begins, and rests on the
   * last, or is `gone` once it arrives. ChoiceFigure plays `data-run`, a list of
   * [x, y, time from 0 to 1]. `along` keeps one speed over the whole route;
   * `legs` gives every leg the same time, so a repeated offset is a pause.
   */
  const travel = (steps: number[], by: P3[], body: string, { pace = "along", rest = "stays" }: { pace?: "along" | "legs"; rest?: "stays" | "gone" } = {}) => {
    const points = by.map((q) => k.axisVector(P, q));
    const lengths = points.map((q, i) => (i ? Math.hypot(q[0] - points[i - 1][0], q[1] - points[i - 1][1]) : 0));
    const total = lengths.reduce((a, b) => a + b, 0);
    let gone = 0;
    const stops = points.map(([x, y], i) => {
      gone += lengths[i];
      const time = pace === "along" ? gone / total : i / (points.length - 1);
      return [Math.round(x * 10) / 10, Math.round(y * 10) / 10, i === points.length - 1 ? 1 : Math.round(time * 1000) / 1000];
    });
    const [x, y] = stops[stops.length - 1];
    return `<g class="f-run" data-pace="${pace}" data-rest="${rest}" data-on="${steps.join(" ")}" data-run="${JSON.stringify(stops)}" style="transform:translate(${x}px,${y}px)">${body}</g>`;
  };

  /** A line round a box's two near sides, for a solid's `inner`. */
  const seam = (x: number, y: number, w: number, d: number, r: number, z: number) => line(k.sideSeam({ x, y, w, d, r }, z, P, 8), "faint");
  const knurls = (x: number, y: number, r: number, z0: number, z1: number, count: number) => k.knurl(x, y, r, z0, z1, count, P);
  /** A dark slot cut into a top face. */
  const slot = (x: number, y: number, w: number, d: number, z: number) => `<path class="f-slot" d="${k.planOutline({ x, y, w, d, r: w / 2 }, z, P)}"/>`;
  /** A hanging cable through four control points. */
  const cord = ([a, b, c, d]: P3[]) => {
    const curve = `M${at(a)}C${at(b)} ${at(c)} ${at(d)}`;
    return `<path class="f-cord-edge" d="${curve}"/><path class="f-cord" d="${curve}"/>`;
  };

  /** A circle on a face that looks left (+y). */
  const disc = (x: number, z: number, r: number, y: number) => path(range(28).map((i): P3 => [x + r * Math.cos((i / 28) * Math.PI * 2), y, z + r * Math.sin((i / 28) * Math.PI * 2)]));
  /** Lettering on a face that looks left (+y), its baseline at z. */
  const words = (text: string, x: number, y: number, z: number, size: number, anchor: "start" | "middle" = "start") =>
    `<text class="f-words" transform="${k.sideMatrix([x, y], z, P, "left")}" font-size="${size}" text-anchor="${anchor}">${text}</text>`;

  return { P, at, path, solid, line, stroke, dots, box, cyl, inset, ring, screws, knob, button, onY, onX, onZ, rect, face, sunk, picture, base, label, gauge, move, pose, show, lit, clip, pipe, drum, bar, travel, seam, knurls, slot, cord, disc, words };
}

export type Pen = ReturnType<typeof pen>;

/** Wraps a drawing. `ID-` in the body becomes the figure's own prefix, so two on a page never share a clip path. */
export const sheet = (name: string, width: number, height: number, body: string) =>
  `<svg class="iso-svg" viewBox="0 0 ${width} ${height}" aria-hidden="true">${body.replaceAll("ID-", `${name}-`)}</svg>`;
