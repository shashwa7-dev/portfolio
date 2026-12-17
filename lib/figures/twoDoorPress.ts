import { camera, type P3, pen, range, sheet } from "./pen";

/**
 * "One engine, two doors". 0: the left door, one button and a picture to copy.
 * 1: the right door, sliders, knobs and patch cables. Either shaft drives the
 * one press, and the same print comes out of it.
 */
export function twoDoorPress(): string {
  const W = 640, H = 400;
  const P = camera([-158, -66, 316, 134, -15, 70], W, H, 56, 33);
  const p = pen(P);
  const { box, cyl, onX, onY, rect, face, sunk, picture, stroke, dots, screws, inset, line, drum, lit, cord } = p;
  const o: string[] = [p.base(-158, -66, 316, 134)];
  const axis = -6, high = 22;
  const shaft = (x: number, length: number, on: number) =>
    lit([on], drum(x, axis, high, length, 3.6) + drum(x, axis, high, 5, 6.4) + drum(x + length / 2 - 8, axis, high, 7.4, 8.6, { tone: "hi" }) + drum(x + length / 2 + 0.6, axis, high, 7.4, 8.6, { tone: "hi" }) + drum(x + length - 5, axis, high, 5, 6.4), "tint");

  // Left door: see it, press it.
  for (const [x, y] of [[-144, -36], [-98, -36], [-144, 30], [-98, 30]]) o.push(cyl(x, y, 3.6, 0, 3, { steps: 20 }));
  o.push(box(-150, -42, 58, 78, 3, 29, { r: 4, steps: 6, bevel: 1, tone: "hi" }), inset(-147, -39, 52, 72, 3, 32));
  o.push(box(-144, -35, 46, 5, 32, 3, { r: 1 }), box(-142, -34, 42, 3, 35, 34, { r: 0.8, tone: "hi" }));
  o.push(lit([0], face(rect(onY(-31), -139, 38, 36, 28), "f-print"), "tint"), lit([0], picture(onY(-31), -139, 38, 36, 28), "ink"));
  for (const x of [-143, -103]) o.push(box(x, -31, 4, 3, 35, 5, { r: 0.6, bevel: 0 }));
  o.push(lit([0], p.button(-121, 6, 15, 32, 7)), screws([[-145, 31, 32], [-97, 31, 32], [-97, -36, 32]]));
  o.push(sunk(-143, 10, 30, 13, 36, 1.6), stroke([[-138, 34.4, 18], [-120, 34.4, 18]], "mid", true), stroke([[-138, 34.4, 14], [-126, 34.4, 14]], "mid", true), dots([[-104, 36, 16]], 1.6));
  o.push(shaft(-92, 48, 0));

  // The one engine.
  o.push(box(-48, -52, 96, 92, 0, 5, { r: 4, steps: 5 }), screws([[-44, 36, 5], [44, 36, 5], [44, -48, 5]]));
  const seam = [18, 46].map((z) => p.seam(-42, -46, 84, 80, 5, z)).join("");
  o.push(box(-42, -46, 84, 80, 5, 55, { tone: "hi", r: 5, steps: 8, bevel: 1.4, inner: seam }), inset(-38, -42, 76, 72, 4, 60, "lo"), screws([[-33, -37, 60], [33, -37, 60], [-33, 25, 60], [33, 25, 60]]));
  o.push(range(7).map((i) => inset(-27 + i * 8, -33, 3.4, 24, 1.7, 60, "lo")).join(""));
  o.push(p.gauge(-14, 11, 11, 60, [35, 35], 5), cyl(20, 10, 7, 60, 2, { steps: 28 }), cyl(20, 10, 4.6, 62, 6, { steps: 24, tone: "hi" }), line(p.knurls(20, 10, 4.6, 62, 68, 26)));
  o.push(face([[-29, 34, 7], [29, 34, 7], [29, 34, 12], [-29, 34, 12]], "f-slot"), dots([[-33, 34, 9.5], [33, 34, 9.5]], 1));
  o.push(sunk(-30, 27, 34, 14, 34, 1.6), range(4).map((i) => stroke([[-27, 32.4, 30 + i * 2.8], [[-6, -2, -10, -4][i], 32.4, 30 + i * 2.8]], "lo", true)).join(""), lit([0, 1], face(rect(onY(34), 12, 31, 6, 6), "f-lamp")), face(rect(onY(34), 22, 31, 6, 6), "f-lamp"));
  o.push(p.label(-146, 44, 34, 14, 0));
  // The tray, and the print: the same one either way.
  o.push(box(-32, 40, 64, 26, 0, 6, { r: 2 }), box(-32, 40, 3, 26, 6, 4, { r: 0.8, bevel: 0 }), inset(-27, 42, 55, 21, 1.5, 6));
  const print = lit([0, 1], box(-23, 35, 46, 27, 8, 1, { r: 0.5, bevel: 0, tone: "hi" }), "ink") + picture((u, v) => [u, 59 - v, 9], -20, 0, 40, 20) + inset(-20, 38, 40, 21, 0.3, 9, "mid");
  const mouth: P3[] = [[-30, 34, 11], [30, 34, 11], [40, 34, 11], [40, 90, 11], [40, 90, -8], [-40, 90, -8], [-40, 34, 0]];
  o.push(p.clip("mouth", mouth, p.travel([0, 1], [[0, -30, 0], [0, -30, 0], [0, 0, 0]], print, { pace: "legs" })));
  o.push(box(29, 40, 3, 26, 6, 4, { r: 0.8, bevel: 0 }));
  o.push(shaft(42, 48, 1));

  // Right door: every control.
  for (const [x, y] of [[96, -44], [144, -44], [96, 42], [144, 42]]) o.push(cyl(x, y, 3.6, 0, 3, { steps: 20 }));
  o.push(box(90, -52, 62, 102, 3, 29, { r: 4, steps: 6, bevel: 1, tone: "hi" }), inset(93, -49, 56, 96, 3, 32), screws([[97, 45, 32], [145, 45, 32], [145, -46, 32]]));
  o.push(stroke([[93, -18, 32], [149, -18, 32]], "faint"), stroke([[93, 2, 32], [149, 2, 32]], "faint"));
  const settings = [[12, 24], [26, 14], [8, 18], [20, 30]];
  for (const [i, pair] of settings.entries()) {
    const x = 102 + i * 12.4;
    o.push(p.slot(x - 1.2, 8, 2.4, 34, 32), range(5).map((j) => stroke([[x + 3, 10 + j * 7.5, 32], [x + 5, 10 + j * 7.5, 32]], "lo", true)).join(""));
    o.push(p.pose(pair.map((d): P3 => [0, d - pair[0], 0]), lit([1], box(x - 3.6, 6 + pair[0], 7.2, 7, 32, 4.4, { tone: "hi", r: 1 }))));
  }
  for (const x of [103, 121, 139]) o.push(p.knob(x, -8, 5, 32, 5));
  const jacks: P3[] = [[101, -42, 32], [113, -42, 32], [125, -42, 32], [139, -42, 32], [107, -27, 32], [121, -27, 32], [137, -27, 32]];
  for (const [x, y, z] of jacks) o.push(cyl(x, y, 3.2, z, 1, { steps: 18 }), dots([[x, y, z + 1]], 1.4, "hi"));
  o.push(cord([[101, -42, 33], [101, -40, 52], [121, -29, 52], [121, -27, 33]]), cord([[139, -42, 33], [139, -38, 46], [107, -31, 46], [107, -27, 33]]));
  o.push(sunk(98, 10, 34, 13, 50, 1.6), range(6).map((i) => stroke([[102 + i * 5, 48.4, 12], [102 + i * 5, 48.4, 12 + [5, 8, 4, 9, 6, 7][i]]], "mid", true)).join(""), dots([[142, 50, 16]], 1.6));
  o.push(face(rect(onX(152), -20, 10, 40, 12)), range(7).map((i) => stroke([[152, -15 + i * 5, 10], [152, -15 + i * 5, 22]], "lo")).join(""));
  return sheet("press", W, H, o.join(""));
}
