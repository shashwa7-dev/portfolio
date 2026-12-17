import * as k from "@/lib/iso/kit";
import { clock, type Span } from "./clock";
import { camera, type P3, pen, range, sheet } from "./pen";

/**
 * "How a Space gets made, and who can make one". The pegboard is the Spacelab
 * canvas. The check finds a loose pipe, marks it and bars the way; once it is
 * seated the check passes, someone fills in the form and presses the button,
 * and balls run from every input through the middle blocks to the picture.
 *
 * No two pipes cross: each turns in its own stretch of height.
 */
export const MARBLE_LOOP = { length: 13.6, rest: 12, lines: [0, 1.6, 4.9, 6.1] };

export function marbleRun(): string {
  // The pipe comes loose and is seated again; the button is pressed.
  const slip = 1.6, seat = 5, press = 6.4, T = MARBLE_LOOP.length;
  const W = 640, H = 470;
  const P = camera([-134, -56, 268, 124, -15, 136], W, H, 54, 31);
  const p = pen(P);
  const { box, cyl, onY, onZ, rect, face, sunk, picture, stroke, dots, screws, inset, line, drum, pipe } = p;
  const c = clock(p, T, MARBLE_LOOP.rest), end = T - 0.4;
  // When balls set off from the inputs, and when they leave the middle.
  const go = [6.9, 9.3], flight = 1.1, onward = go.map((g) => g + flight + 0.15);
  const flash = (at: number[], long = 0.9): Span[] => at.map((a) => [a, a + long]);
  const o: string[] = [p.base(-134, -56, 268, 124)];

  // The board, in two shoes, braced at each end.
  // How much of a sunk window's floor its right edge hides from this camera.
  const hidden = 1.16;
  const back = -38, front = -30, node = -20, mid = -25;
  o.push(box(-124, -48, 248, 26, 0, 5, { r: 2 }), screws([[-116, -27, 5], [0, -27, 5], [116, -27, 5]]));
  o.push(box(-120, back, 240, front - back, 5, 128, { r: 1.5, tone: "hi" }));
  o.push(inset(-117, back + 2, 234, 4, 1, 133));
  o.push(dots(range(23).flatMap((i) => range(11).map((j): P3 => [-110 + i * 10, front, 22 + j * 10])), 0.75, "lo"));
  for (const x of [-120, 106]) o.push(box(x, front, 14, 6, 5, 9, { r: 1 }), dots([[x + 7, front + 6, 9.5]], 1));

  type Node = [x: number, z: number, w: number, h: number];
  const N = { image: [-110, 98, 34, 26], text: [-110, 60, 34, 26], style: [-110, 22, 34, 26], model: [-34, 74, 42, 34], tool: [-34, 22, 42, 30], out: [54, 34, 52, 48] } satisfies Record<string, Node>;
  const block = ([x, z, w, h]: Node, art: string, on: Span[]) =>
    c.cue(on, box(x, front, w, node - front, z, h, { r: 1.6, tone: "hi" }), "ink") +
    c.cue(on, sunk(x + 4, z + 4, w - 8, h - 8, node, 1.6), "tint") +
    art +
    dots([[x + 2, node, z + 2], [x + w - 2, node, z + 2], [x + 2, node, z + h - 2], [x + w - 2, node, z + h - 2]], 0.6);
  // Each pipe leaves a block's right side at one height and enters the next at another.
  const run = (from: number, z0: number, turn: number, to: number, z1: number) => pipe([[from, mid, z0], [turn, mid, z0], [turn, mid, z1], [to, mid, z1]], 3, 8);
  const straight = (from: number, z: number, to: number) => pipe([[from, mid, z], [(from + to) / 2, mid, z], [to, mid, z]], 3);
  const collar = (x: number, z: number) => drum(x, mid, z, 3, 4.4, { tone: "hi" });

  o.push(block(N.image, picture(onY(node - 1.6), -106, 103, 26 - hidden, 16), flash(go.map((g) => g - 0.25), 0.6)));
  o.push(block(N.text, [66, 70.5, 75, 79.5].map((z, i) => stroke([[-104, node - 1.6, z], [[-88, -83, -85, -82][i], node - 1.6, z]], "mid", true)).join(""), flash(go.map((g) => g - 0.25), 0.6)));
  o.push(block(N.style, line(p.disc(-93, 35, 6, node - 1.6), "mid") + line(p.disc(-93, 35, 2.4, node - 1.6), "mid"), flash(go.map((g) => g - 0.25), 0.6)));
  o.push(collar(-76, 111), collar(-76, 80), collar(-76, 67), collar(-76, 33));
  o.push(run(-73, 111, -54, -34, 100), straight(-73, 80, -34), run(-73, 67, -54, -34, 45), straight(-73, 33, -34));
  const route = (x0: number, z0: number, turn: number, x1: number, z1: number) => { const s = Math.sign(z1 - z0) * Math.min(6, Math.abs(z1 - z0) / 2); return (z0 === z1 ? [[x0, z0], [x1, z1]] : [[x0, z0], [turn - 6, z0], [turn - 1.8, z0 + s * 0.3], [turn, z0 + s], [turn, z1 - s], [turn + 1.8, z1 - s * 0.3], [turn + 6, z1], [x1, z1]]).map(([x, z]) => p.at([x, mid, z]) as [number, number]); };
  for (const g of go) for (const [z0, z1, w] of [[111, 100, 0], [80, 80, 0.12], [67, 45, 0.06], [33, 33, 0.18]]) o.push(c.ball(g + w, g + w + flight, route(-73, z0, -54, -18, z1)));

  o.push(block(N.model, range(3).map((i) => line(p.disc(-13, 91, 3.4 + i * 3.4, node - 1.6), "mid")).join(""), flash(onward.map((a) => a - 0.3), 0.8)));
  const sliders = [[29, -20], [37, -6], [45, -14]];
  o.push(block(N.tool, sliders.map(([z, x]) => stroke([[-27, node - 1.6, z], [1, node - 1.6, z]], "mid", true) + face(rect(onY(node - 1.6), x - 1.6, z - 2, 3.2, 4), "f-field")).join(""), flash(onward.map((a) => a - 0.3), 0.8)));
  o.push(collar(8, 91), collar(8, 44));
  o.push(straight(11, 44, 54));
  const loose = run(11, 91, 30, 54, 68) + drum(47, mid, 68, 3, 4.4, { tone: "hi" });
  const out: Span[] = [[slip, seat]], seated: Span[] = [[0, slip], [seat, T]], failed: Span[] = [[slip + 0.15, seat - 0.2]];
  o.push(c.when(seated, loose));
  for (const g of onward) o.push(c.ball(g, g + flight, route(11, 91, 30, 70, 68)), c.ball(g + 0.1, g + 0.1 + flight, route(11, 44, 30, 70, 44)));
  const made: Span[] = [[onward[0] + flight, end]];
  o.push(block(N.out, c.when(made, face(rect(onY(node - 1.6), 58, 38, 44, 40), "f-right") + c.cue(made, picture(onY(node - 1.6), 58, 42, 44 - hidden, 32), "ink")), made));
  o.push(c.when(failed, c.cue(failed, face(rect(onY(node), 54, 34, 52, 48), "f-missing"), "ink", "bad")));
  o.push(c.when(out, c.track([[slip, [0, 0, 0]], [slip + 0.6, [0, 15, -3]], [seat - 0.7, [0, 15, -3]], [seat - 0.05, [0, 0, 0]]], c.cue(failed, loose, "solid", "bad"))));
  // What the check says, on a plate above the result, and where it points.
  const said = (spans: Span[], text: string, mark: string, hue?: "bad") => c.when(spans, c.cue(hue || spans[0][0] ? [[0, T]] : [], p.words(text, 34, -24, 107, 11) + mark, "ink", hue));
  const badge = (x: number, z: number, y: number, r: number) => `<path class="f-alert" d="${p.disc(x, z, r, y)}"/><text class="f-alert-mark" transform="${k.sideMatrix([x, y], z - r * 0.58, P, "left")}" font-size="${r * 1.7}" text-anchor="middle">!</text>`;
  o.push(box(16, front, 100, 6, 100, 22, { r: 1.5, tone: "hi" }), inset(18, front + 1, 96, 4, 0.8, 122));
  o.push(said([[0, slip + 0.15]], "Draft", line(p.disc(25, 111, 4, -24), "mid")));
  o.push(said([failed[0]], "1 loose pipe", badge(25, 111, -24, 5), "bad"));
  o.push(said([[seat, T]], "Check passed", `<path class="f-tick" d="${p.path([[21, -24, 111], [24, -24, 107.5], [30, -24, 115]], false)}"/>`));
  o.push(c.when(failed, c.cue(failed, badge(39, 91, node, 6.4), "ink", "bad")));

  // The check lamp.
  o.push(cyl(112, -9, 5, 0, 2, { steps: 28 }), cyl(112, -9, 2, 2, 20, { steps: 20, crease: "none" }), cyl(112, -9, 4.6, 22, 2, { steps: 28 }), c.cue(failed, c.cue([[seat, end]], cyl(112, -9, 3.8, 24, 8, { steps: 28, bevel: 0.6 })), "solid", "bad"));

  // Spare blocks for anyone to add.
  o.push(box(-122, 4, 108, 48, 0, 4, { r: 3 }), inset(-119, 7, 102, 42, 2, 4));
  for (const x of [-86, -52]) o.push(box(x, 8, 2, 40, 4, 5, { r: 0.6, bevel: 0 }));
  for (const [i, x] of [-116, -82, -48].entries()) {
    o.push(box(x, 14, 27, 28, 4, 8, { tone: "hi", r: 1.6 }), face(rect(onZ(12), x + 4, 18, 19, 20)));
    o.push(i === 0 ? picture((u, v) => [u, 36 - v, 12], x + 4, 0, 19, 15) : i === 1 ? p.ring(x + 13.5, 28, 6, 12, "mid") + p.ring(x + 13.5, 28, 2.6, 12, "mid") : [23, 28, 33].map((y) => stroke([[x + 7, y, 12], [x + 20, y, 12]], "mid", true)).join(""));
  }

  // The form: what anyone who runs it sees.
  o.push(box(12, 4, 108, 52, 0, 14, { r: 4, steps: 6, tone: "hi", bevel: 1 }), inset(15, 7, 102, 46, 3, 14), dots([[18, 10, 14], [114, 10, 14], [18, 50, 14], [114, 50, 14]], 0.7));
  for (const [i, y] of [12, 25, 38].entries()) {
    o.push(face(rect(onZ(14), 22, y, 50, 9), "f-field"), c.when([[5.5 + i * 0.22, end]], c.cue([[0, T]], stroke([[26, y + 4.5, 14], [[58, 66, 50][i], y + 4.5, 14]], "hi", true), "ink")));
  }
  o.push(c.cue([[seat, end]], p.ring(95, 30, 15, 14, "lo") + cyl(95, 30, 13.4, 14, 1.2, { steps: 48 }) + c.track([[press, [0, 0, 0]], [press + 0.14, [0, 0, -3.5]], [press + 0.34, [0, 0, 0]]], cyl(95, 30, 12, 15.2, 6, { steps: 48, bevel: 0.9, tone: "hi" }))));
  o.push(face(rect(onY(56), 22, 4, 26, 6)), face(rect(onY(56), 88, 4, 18, 6)));
  return sheet("marble", W, H, o.join(""));
}
