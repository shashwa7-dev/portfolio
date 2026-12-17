import { clock, corners, hull, type Key, mask, type Span } from "./clock";
import { camera, type P3, pen, range, sheet } from "./pen";

/**
 * "Before an asset is saved". Assets leave the "new" housing one at a time and
 * stop at the check. One already has its width and height: a flag goes up and
 * it passes the package untouched. The next has none, so
 * @shop-os/media-meta closes on it, reads its size and tags it, and then it is saved too.
 */
export const CHECK_LOOP = { length: 10.6, rest: 8, lines: [0, 1.3, 4.7, 6.9] };

export function sizeCheck(): string {
  const W = 640, H = 420, T = CHECK_LOOP.length;
  const P = camera([-222, -34, 444, 96, -15, 108], W, H, 60, 30), p = pen(P), c = clock(p, T, CHECK_LOOP.rest);
  const { box, onX, onY, rect, face, dots, screws, inset, picture, stroke, words, disc } = p;
  const foot = 12, check = -104, probe = 36, open = { w: 90, h: 62 };
  const o = [p.base(-222, -34, 444, 96)];

  // The package's own back panel, then the lane that runs past it.
  o.push(box(-24, -18, 120, 6, 0, 104, { r: 2, tone: "hi" }), dots(range(11).flatMap((i) => range(7).map((j): P3 => [-14 + i * 10, -12, 18 + j * 10])), 0.8, "lo"), words("Node package", -16, -12, 89, 12));
  // The check's flag: up when the width and height are already there.
  const flag = box(check - 1.2, -13, 2.4, 2.4, 0, 106, { r: 1, bevel: 0 });
  const cloth = face([[check + 1, -11, 46], [check + 25, -11, 54], [check + 1, -11, 62]], "f-lamp");
  o.push(flag, c.track([[1.3, [0, 0, 0]], [1.7, [0, 0, 42]], [3.1, [0, 0, 42]], [3.5, [0, 0, 0]]], c.cue([[1.3, 3.5]], cloth)));
  o.push(box(-166, -5, 332, 12, 0, foot, { r: 1.5, tone: "hi" }), stroke([[-160, 1, foot], [160, 1, foot]], "mid"));
  o.push(box(-214, -22, 54, 44, 0, 88, { r: 2.5, tone: "hi", bevel: 1 }), inset(-211, -19, 48, 38, 2, 88), screws([[-208, -16, 88], [-166, -16, 88], [-166, 16, 88], [-208, 16, 88]]));
  o.push(face(rect(onX(-160), -3, foot, 8, 70), "f-slot"), words("new", -206, 22, 46, 14));

  const lane = hull(p, corners(-160, 162, 0, 3, foot, 84));
  const asset = (w: number, h: number, sized: Span[]) =>
    c.when(sized, c.cue(sized, box(w / 2 - 15, 0, 11, 2.4, foot + h, 5, { r: 0.6, bevel: 0 }))) +
    box(-w / 2, 0, w, 2.4, foot, h, { r: 0.6, bevel: 0, tone: "hi" }) +
    face(rect(onY(2.4), -w / 2 + 3, foot + 3, w - 6, h - 6), "f-print") +
    picture(onY(2.4), -w / 2 + 3, foot + 7, w - 6, h - 14);
  const stops = (list: [number, number][]): Key[] => list.map(([t, x]) => [t, [x, 0, 0]]);
  const tall = { w: 48, h: 60 }, wide = { w: 84, h: 47 };
  o.push(mask("sized", [lane], c.track(stops([[0, -260], [1, check], [2, check], [4, 260]]), asset(tall.w, tall.h, [[0, T]]))));
  o.push(mask("unsized", [lane], c.track(stops([[0, -260], [3.4, -260], [4.4, check], [5.7, check], [6.5, probe], [9.1, probe], [10.2, 260]]), asset(wide.w, wide.h, [[7.2, T]]))));

  // The package's frame stands open, and closes only on an asset with no size.
  for (const side of [-1, 1]) for (const top of [0, 1]) {
    const x = probe + (side * open.w) / 2, z = foot + (top ? open.h : 0);
    const shut: P3 = [(-side * (open.w - wide.w)) / 2, 0, top ? wide.h - open.h : 0];
    const corner = box(side < 0 ? x - 4 : x, 3, 4, 5, top ? z - 16 : z, top ? 20 : 16, { r: 0.8, tone: "hi" }) + (top ? box(side < 0 ? x : x - 18, 3, 18, 5, z, 4, { r: 0.8, tone: "hi" }) : "");
    o.push(c.track([[6.6, [0, 0, 0]], [7.1, shut], [8.5, shut], [8.95, [0, 0, 0]]], c.cue([[7.1, 8.6]], corner)));
  }

  o.push(box(160, -22, 54, 44, 0, 88, { r: 2.5, tone: "hi", bevel: 1 }), inset(163, -19, 48, 38, 2, 88), screws([[166, -16, 88], [208, -16, 88], [208, 16, 88], [166, 16, 88]]));
  o.push(words("saved", 166, 22, 46, 14), c.cue([[3.6, 4.6], [9.8, T]], `<path class="f-lamp" d="${disc(171, 32, 3.4, 22)}"/>`));

  // What each stop says.
  const sign = (x: number, w: number, name: string, says: [Span, string, boolean][]) => {
    const left = x - w / 2 + 6;
    o.push(box(x - w / 2, 42, w, 12, 0, 34, { r: 2, tone: "hi" }), words(name, left, 54, 22, 9.5));
    for (const [span, text, found] of says) o.push(c.when([span], c.cue(found ? [span] : [], words(text, left, 54, 7, 12), "ink")));
  };
  sign(check, 88, "has a size?", [[[1.3, 3.2], "1080 × 1350", true], [[4.7, 6.4], "missing", false]]);
  sign(probe, 116, "@shop-os/media-meta", [[[2.4, 3.8], "not needed", false], [[6.6, 7.1], "reading", false], [[7.1, 9.5], "1920 × 1080", true]]);
  return sheet("check", W, H, o.join(""));
}
