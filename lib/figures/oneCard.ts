import * as k from "@/lib/iso/kit";
import * as G from "@/lib/iso/lathe.mjs";
import { clock, type Span } from "./clock";
import { camera, type P3, type Pen, pen, range, sheet } from "./pen";

/**
 * "One card, many brands". The card is the payer's subscription and never
 * leaves its one reader. The shops spend in turn, each on its own clock: the
 * spend runs along that shop's line to the card, then its own receipt prints.
 * An old receipt lifts off before the next, so nothing resets at once.
 */
export const CARD_LOOP = { length: 12, rest: 7.4, lines: [0, 3, 6, 9] };
const T = CARD_LOOP.length;

/** When each shop, left to right, spends. */
const turn = (i: number) => [0, 6, 3, 9][i] + 0.3;
/** A stretch of the loop, wrapped round its end. */
const span = (from: number, long: number): Span[] => { const a = from % T, b = a + long; return b <= T ? [[a, b]] : [[a, T], [0, b - T]]; };

export function oneCard(): string {
  const W = 640, H = 440;
  const P = camera([-146, -82, 292, 160, -15, 94], W, H, 57, 34);
  const p = pen(P), c = clock(p, T, CARD_LOOP.rest);
  const { box, cyl, onY, onZ, rect, face, dots, screws, inset, stroke, sunk } = p;
  const o: string[] = [p.base(-146, -82, 292, 160)];

  // One reader, one card.
  o.push(box(-86, -72, 172, 14, 0, 24, { r: 2, tone: "hi" }), screws([[-78, -65, 24], [78, -65, 24]]));
  o.push(card(p, -58, -58, 14, 116, 74));
  o.push(box(-86, -55, 172, 20, 0, 24, { r: 3, tone: "hi", bevel: 0.9 }), inset(-83, -52, 166, 14, 1.5, 24), screws([[-78, -45, 24], [78, -45, 24]]));
  o.push(sunk(-76, 7, 56, 11, -35, 1.6), stroke([[-71, -36.6, 14], [-38, -36.6, 14]], "mid", true), stroke([[-71, -36.6, 10.5], [-50, -36.6, 10.5]], "mid", true));
  for (const i of range(6)) o.push(box(34 + i * 7, -35, 4.6, 1.2, 9, 5, { r: 0.4, bevel: 0 }));
  o.push(face(rect(onY(-35), -10, 5, 34, 14), "f-field"));
  for (const i of range(4)) o.push(c.cue(span(turn([0, 2, 1, 3][i]) + 0.75, 2.6), face(rect(onY(-35), -6 + i * 7, 10, 4, 4), "f-lamp")));
  o.push(p.label(-134, -60, 34, 18, 0));

  const shops = range(4).map((i) => -134 + i * 71);
  const ports = [-64, -22, 22, 64];
  for (const [i, x] of shops.entries()) {
    o.push(cyl(ports[i], -41, 2.6, 24, 4, { steps: 18, tone: "hi" }), cyl(ports[i], -41, 1.4, 28, 2, { steps: 14 }));
    // An overhead line from the reader to the shop's own post.
    const run: P3[] = [[ports[i], -41, 30], [ports[i], -26, 36], [x + 11, 0, 38], [x + 11, 10, 46]];
    const [a, b, d, e] = run.map((q) => p.at(q) as [number, number]);
    const along = range(17).map((j): [number, number] => { const t = 1 - j / 16, u = 1 - t; return [0, 1].map((n) => u * u * u * a[n] + 3 * u * u * t * b[n] + 3 * u * t * t * d[n] + t * t * t * e[n]) as [number, number]; });
    o.push(c.cue(span(turn(i), 1), p.cord(run), "ink"), c.ball(0, 0.8, along, 4, turn(i)));
  }
  for (const [i, x] of shops.entries()) o.push(shop(p, c, i, x, 4));
  o.push(dots(range(28).map((i): P3 => [-134 + i * 10, 71, 0]), 0.6, "lo"));
  return sheet("card", W, H, o.join(""));
}


/** A small shop: step, window, door, awning, sign, and a receipt printer on its roof. */
function shop(p: Pen, c: ReturnType<typeof clock>, i: number, x: number, y: number): string {
  const { box, cyl, onX, onY, onZ, rect, face, path, stroke, dots, inset, clip, sunk } = p;
  const w = 50, d = 36, h = 34, f = y + d, right = x + w, slot = y + 22;
  const o: string[] = [];
  o.push(box(x - 2, y - 2, w + 4, d + 14, 0, 2.4, { r: 2, bevel: 0.4 }));
  o.push(box(x, y, w, d, 2.4, h - 2.4, { tone: "hi", r: 1 }));
  // Parapet and roof.
  o.push(inset(x + 2.4, y + 2.4, w - 4.8, d - 4.8, 0.6, h, "lo"));
  // The post the line lands on.
  o.push(cyl(x + 11, y + 6, 2.6, h, 1.4, { steps: 18 }), cyl(x + 11, y + 6, 1.1, h + 1.4, 10, { steps: 14, crease: "none" }), cyl(x + 11, y + 6, 1.9, h + 10.4, 2.4, { steps: 16, tone: "hi" }));
  if (i % 2) o.push(box(right - 18, y + 5, 12, 10, h, 6, { r: 1 }), dots([[right - 12, y + 10, h + 6]], 1), p.ring(right - 12, y + 10, 3, h + 6));
  else o.push(cyl(right - 10, y + 10, 4, h, 5, { steps: 22 }), cyl(right - 10, y + 10, 5, h + 5, 1.4, { steps: 24 }));
  // The printer: its back, the receipt, then its front.
  o.push(box(x + 11, slot - 4, 28, 3.4, h, 6, { r: 0.8 }));
  const zig: P3[] = [[x + 14, slot, h], [x + 36, slot, h], [x + 36, slot, h + 32], ...range(5).flatMap((j): P3[] => [[x + 33.8 - j * 4.4, slot, h + 34.6], [x + 31.6 - j * 4.4, slot, h + 32]])];
  const rows = [26, 21, 16].map((z, j) => stroke([[x + 17.5, slot, h + z], [x + [32, 27, 30][j], slot, h + z]], "mid", true)).join("");
  const receipt = `<path class="f-print" d="${path(zig)}"/>${rows}<path class="f-total" d="${path([[x + 17.5, slot, h + 10.5], [x + 32, slot, h + 10.5]], false)}"/>`;
  o.push(clip(`slip${i}`, rect(onY(slot), x + 10, h + 4, 32, 70), c.track([[0, [0, 0, -38]], [0.9, [0, 0, -38]], [1.3, [0, 0, -24]], [1.45, [0, 0, -24]], [1.9, [0, 0, 0]], [10.4, [0, 0, 0]], [11, [0, 0, 16], { alpha: 0 }], [11.01, [0, 0, -38], { alpha: 0, ease: "line" }], [11.2, [0, 0, -38]]], receipt, turn(i))));
  o.push(box(x + 11, slot + 0.6, 28, 4, h, 6, { r: 0.8, tone: "hi" }), dots([[x + 14, slot + 4.6, h + 3]], 0.9));
  // Front: window, door, side window.
  o.push(sunk(x + 4, 9, 25, 13, f, 1.8), stroke([[x + 16.5, f, 9], [x + 16.5, f, 22]], "mid"));
  o.push(sunk(x + 33, 2.4, 12, 19.6, f, 1.8), dots([[x + 35, f - 0.4, 11]], 0.9, "hi"));
  o.push(face(rect(onX(right), y + 8, 12, 18, 11)), stroke([[right, y + 17, 12], [right, y + 17, 23]], "lo"));
  // Awning: six stripes, a valance and the near end.
  const n = 6, s = (w + 2) / n, top = 31, low = 23.5, drop = 20;
  for (const j of range(n)) {
    const a = x - 1 + j * s, b = a + s, cls = j % 2 ? "f-awning" : "f-awning f-awning-dark";
    o.push(face([[a, f, top], [b, f, top], [b, f + 10, low], [a, f + 10, low]], cls), face([[a, f + 10, low], [b, f + 10, low], [b, f + 10, drop], [a, f + 10, drop]], cls));
  }
  o.push(face([[right + 1, f, top], [right + 1, f + 10, low], [right + 1, f + 10, drop], [right + 1, f, top - 3.5]], "f-awning"));
  o.push(face(rect(onZ(2.5), x + 33, f + 3, 12, 6), "f-recess"));
  return o.join("");
}

/** The payment card, upright, facing left. Laid out on a card 100 units wide. */
function card({ P, solid, path, onY, rect, face }: Pen, x: number, y: number, z: number, w: number, h: number): string {
  const u = w / 100, Y = y + 2.4, top = z + h;
  const corner = range(7).map((i) => (i * 15 * Math.PI) / 180);
  const outline = ([[w - 6, h - 6, 0], [6, h - 6, 1], [6, 6, 2], [w - 6, 6, 3]] as const).flatMap(([cx, cy, q]) => corner.map((a) => [cx + 6 * Math.cos(a + (q * Math.PI) / 2), cy + 6 * Math.sin(a + (q * Math.PI) / 2)]));
  const F = G.frameOf([x, y, z], [0, 1, 0], [1, 0, 0], [0, 0, 1]);
  const on = (pts: Span[], width = 1) => `<path class="f-on" style="stroke-width:${width}px" d="${path(pts.map(([a, b]): P3 => [x + a * u, Y, top - b * u]), false)}"/>`;
  const disc = range(40).map((i): P3 => [x + (82 + 10 * Math.cos((i / 40) * Math.PI * 2)) * u, Y, top - (17 + 10 * Math.sin((i / 40) * Math.PI * 2)) * u]);
  return (
    `<g class="f-card">${solid(G.prismOf(F, outline, 0, 2.4, P), { tone: "hi" })}</g>` +
    face(rect(onY(Y), x + 8 * u, top - 25 * u, 16 * u, 12 * u), "f-chip") +
    `<path class="f-chip-line" d="${path([[x + 8 * u, Y, top - 19 * u], [x + 24 * u, Y, top - 19 * u]], false)}${path([[x + 13.4 * u, Y, top - 25 * u], [x + 13.4 * u, Y, top - 13 * u]], false)}${path([[x + 18.6 * u, Y, top - 25 * u], [x + 18.6 * u, Y, top - 13 * u]], false)}"/>` +
    range(4).map((i) => on([[8 + i * 14, 36], [18 + i * 14, 36]], 2.4)).join("") +
    on([[8, 44], [38, 44]], 1.2) +
    `<path class="f-on" style="stroke-width:1.4px" d="${path(disc)}"/>` +
    `<text class="f-dollar" transform="${k.sideMatrix([x + 82 * u, Y], top - 22.4 * u, P, "left")}" font-size="${15 * u}" text-anchor="middle">$</text>`
  );
}
