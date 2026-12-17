import { clock, mask, type Span } from "./clock";
import { camera, pen, sheet } from "./pen";

/**
 * "The same page, guessed and measured". One page of the gallery loads on two
 * walls. Guessed tiles are all squares, so the ones below a picture jump when
 * it lands; measured tiles already have its shape. Both walls end as they
 * began, one page further on, so the loop has no seam.
 */
export const WALL_LOOP = { length: 8.4, rest: 2.3, lines: [0, 2.5, 5.6] };

export function loadWalls(): string {
  const W = 640, H = 440, T = WALL_LOOP.length;
  const P = camera([-142, -34, 284, 62, -15, 132], W, H, 58, 29), p = pen(P), c = clock(p, T, WALL_LOOP.rest);
  const { box, onY, rect, face, dots, inset, picture, words } = p;
  const o = [p.base(-142, -34, 284, 62)];
  type Tile = { col: 0 | 1; z: number; h: number; guess: number; ratio: string; land: number; jump?: [number, number] };
  // Two columns, 48 wide. Each column of a page is 108 tall, gaps included, guessed or not.
  const tiles: Tile[] = [
    { col: 0, z: 109, h: 60, guess: 109, ratio: "4:5", land: 2.6 },
    { col: 1, z: 109, h: 32, guess: 109, ratio: "3:2", land: 3.4 },
    { col: 0, z: 43, h: 36, guess: 55, ratio: "4:3", land: 4.2, jump: [2.6, -12] },
    { col: 1, z: 71, h: 64, guess: 55, ratio: "3:4", land: 5, jump: [3.4, 16] },
  ];
  for (const side of [0, 1]) {
    const x0 = side ? 5 : -135, y = -4, inner = y - 2;
    o.push(box(x0 - 2, -20, 134, 26, 0, 4, { r: 2 }), box(x0, -12, 130, 8, 4, 126, { r: 2, tone: "hi" }), words(side ? "Measured" : "Guessed", x0 + 14, y, 117, 10));
    const win = rect(onY(y), x0 + 7, 5, 116, 107);
    const art: string[] = [];
    for (const page of [0, 1]) for (const t of tiles) {
      const x = x0 + 14 + t.col * 54, dz = page * -108, at = onY(inner);
      const shot = face(rect(at, x, t.z - t.h + dz, 48, t.h), "f-print") + picture(at, x, t.z - t.h + dz + 4, 48, t.h - 8);
      if (!page) { art.push(shot); continue; }
      const wait: Span[] = [[0, t.land + 0.2]];
      if (side) art.push(c.when(wait, c.cue([[1.9, t.land + 0.2]], face(rect(at, x, t.z - t.h + dz, 48, t.h), "f-recess"), "tint") + words(t.ratio, x + 24, inner, t.z - t.h / 2 - 4 + dz, 12, "middle")));
      else {
        const hole = face(rect(at, x, t.guess - 48 + dz, 48, 48), "f-guess") + words("?", x + 24, inner, t.guess - 29 + dz, 14, "middle");
        art.push(c.when(wait, t.jump ? c.track([[t.jump[0] + 0.1, [0, 0, 0]], [t.jump[0] + 0.24, [0, 0, t.jump[1]]], [T, [0, 0, t.jump[1]]]], c.cue([[t.jump[0] + 0.1, t.jump[0] + 1.1]], hole, "ink", "bad")) : hole));
      }
      art.push(c.track([[0, [0, 22, 8], { alpha: 0 }], [t.land, [0, 22, 8], { alpha: 0 }], [t.land + 0.3, [0, 0, 0]], [T, [0, 0, 0]]], side ? c.cue([[t.land + 0.2, t.land + 1.2]], shot, "ink") : shot));
    }
    o.push(face(win, "f-wall"), mask(`wall${side}`, [p.path(win)], face([[x0 + 5, inner, 3], [x0 + 124, inner, 3], [x0 + 124, inner, 112], [x0 + 5, inner, 112]], "f-recess") + c.track([[0.4, [0, 0, 0]], [1.8, [0, 0, 108]], [T, [0, 0, 108]]], art.join(""))), `<path class="f-rim" d="${p.path(win)}"/>`);
    o.push(dots([[x0 + 4, y, 126], [x0 + 126, y, 126], [x0 + 4, y, 8], [x0 + 126, y, 8]]), inset(x0 + 1, -8, 128, 2, 0.6, 4, "lo"));
  }
  return sheet("walls", W, H, o.join(""));
}
