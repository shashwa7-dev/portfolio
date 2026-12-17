import { clock, corners, hull, mask, type Span } from "./clock";
import { camera, type P3, pen, range, sheet } from "./pen";

/**
 * "Before anything reaches dev". Branches leave the feature housing one by one
 * and stop under three probes. One passes, so the gate lifts and it goes into
 * dev. The next breaks the chat: it turns red, a ram pushes it off the belt
 * and it drops into the bin.
 */
export const LINE_LOOP = { length: 12.4, rest: 8.4, lines: [0, 1.8, 5.3, 7.7] };

export function inspectionLine() {
  const W = 640, H = 440, T = LINE_LOOP.length;
  const P = camera([-178, -62, 342, 162, -15, 84], W, H, 57, 33);
  const p = pen(P), c = clock(p, T, LINE_LOOP.rest);
  const { box, cyl, onX, onY, onZ, rect, face, dots, screws, inset, line, stroke } = p;
  const o: string[] = [p.base(-178, -62, 342, 162)];
  const belt = 20, mid = -4, at = -36, probes = [-54, -36, -18];

  o.push(box(-88, -54, 104, 22, 0, 5, { r: 2 }), screws([[-82, -36, 5], [10, -36, 5]]));
  o.push(box(-82, -50, 92, 12, 5, 77, { r: 2, tone: "hi" }));
  for (const x of [-60, -18]) o.push(face(rect(onY(-38), x, 22, 6, 7), "f-slot"));

  // The belt, its slats running whenever a branch moves.
  for (const x of [-104, -54, -4, 46]) for (const y of [-26, 22]) o.push(box(x, y, 7, 6, 0, 7, { r: 1 }));
  o.push(box(-112, -28, 200, 58, 7, 11, { r: 2, tone: "hi" }), box(-112, -22, 200, 44, 18, 2, { r: 0.5, bevel: 0 }));
  const run = 376, gap = run / 46;
  const slats = line(range(Math.ceil((200 + run) / gap) + 1).map((i) => p.path([[-112 - run + i * gap, -22, belt], [-112 - run + i * gap, 22, belt]], false)).join(""), "faint");
  o.push(mask("slats", [p.path(rect(onZ(belt), -112, -22, 200, 44))], c.track([[0, [0, 0, 0]], [0.3, [0, 0, 0]], [1.6, [109, 0, 0]], [3.5, [109, 0, 0]], [5, [267, 0, 0]], [5.5, [267, 0, 0]], [6.8, [run, 0, 0]], [T, [run, 0, 0]]], slats)));
  o.push(range(10).map((i) => line(p.disc(-102 + i * 20, 12.5, 3.6, 30)) + dots([[-102 + i * 20, 30, 12.5]], 0.9)).join(""));

  // Where branches come from.
  o.push(box(-170, -34, 58, 60, 0, 46, { r: 2.5, tone: "hi", bevel: 1 }), inset(-167, -31, 52, 54, 2, 46), screws([[-163, -27, 46], [-119, -27, 46], [-163, 19, 46], [-119, 19, 46]]));
  o.push(face(rect(onX(-112), -20, 20, 32, 14), "f-slot"), p.words("feature", -165, 26, 25, 12), p.words("branch", -165, 26, 12, 12));

  // The far gatepost.
  o.push(box(64, -41, 11, 12, 0, 4, { r: 1.5 }), box(66, -38, 7, 7, 4, 52, { r: 1, tone: "hi" }));

  // The way out for a branch that fails: a ramp off the belt and a bin.
  o.push(box(-72, 52, 72, 42, 0, 15, { r: 2, tone: "hi" }));
  const rim = rect(onZ(15), -68, 56, 64, 34);
  o.push(`<path class="f-slot" d="${p.path(rim)}"/>`);
  o.push(face([[-68, 30, 19], [-4, 30, 19], [-4, 57, 14], [-68, 57, 14]], "f-ramp"), range(5).map((i) => stroke([[-60 + i * 12, 31, 19], [-60 + i * 12, 56, 14.2]], "faint")).join(""));
  for (const x of [-71, -5]) o.push(face([[x, 30, 23], [x, 56, 18], [x, 56, 13], [x, 30, 18]], "f-recess"), face([[x, 30, 23], [x + 3, 30, 23], [x + 3, 56, 18], [x, 56, 18]], "f-recess"));

  const branch = (bad: boolean) => {
    const z = belt, t = belt + 9, seen: Span[] = bad ? [[7.4, 12], [7.65, 12]] : [[2.1, 5.2], [2.35, 5.2], [2.6, 5.2]];
    const pad = (i: number) => {
      const cx = probes[i], art = [
        p.path(rect(onZ(t + 1.4), cx - 2.8, mid - 2.8, 5.6, 5.6)),
        [[-3.2, -1.6], [2.5, -3.2], [1.6, 3.2]].map(([a, b]) => p.path(range(12).map((j): P3 => [cx + a + 1.4 * Math.cos(j * 0.5236), mid + b + 1.4 * Math.sin(j * 0.5236), t + 1.4]))).join("") + p.path([[cx - 1.9, mid - 1.9, t + 1.4], [cx + 1.1, mid - 2.9, t + 1.4]], false) + p.path([[cx - 2.2, mid - 0.6, t + 1.4], [cx + 0.7, mid + 2.2, t + 1.4]], false),
        p.path([[cx - 3.7, mid - 3, t + 1.4], [cx + 3.7, mid - 3, t + 1.4], [cx + 3.7, mid + 2, t + 1.4], [cx - 0.5, mid + 2, t + 1.4], [cx - 2.2, mid + 4.2, t + 1.4], [cx - 2.2, mid + 2, t + 1.4], [cx - 3.7, mid + 2, t + 1.4]]),
      ][i];
      if (bad && i === 2) return p.ring(cx, mid, 6.8, t, "mid") + `<path class="f-blank" d="${p.path(range(20).map((j): P3 => [cx + 4.6 * Math.cos(j * 0.31416), mid + 4.6 * Math.sin(j * 0.31416), t]))}"/>` + stroke([[cx - 6.8, mid, t], [cx - 2, mid - 1.8, t], [cx + 1, mid + 2.2, t], [cx + 6.8, mid, t]], "hi");
      return c.cue([seen[i]], cyl(cx, mid, 6.8, t, 1.4, { steps: 28 }) + line(art, "mid"), "tint");
    };
    const body = box(at - 28, mid - 13, 56, 26, z, 9, { r: 2, tone: "hi" }) + inset(at - 26, mid - 11, 52, 22, 1.4, t) + range(3).map(pad).join("");
    return bad ? c.cue([[7.9, 12]], body, "solid", "bad") : body;
  };
  const mouth = hull(p, corners(-112, 150, -20, 12, 20, 34));
  const over = hull(p, corners(-78, 40, -20, 60, 17, 70)), hole = hull(p, [...rim, ...rim.map(([x, y, z]): P3 => [x, y, z + 50])]);

  // The ram that clears the belt, through two ports in the column.
  const ram = box(-57, -60, 4, 37, 23, 4.5, { r: 0.8, bevel: 0 }) + box(-15, -60, 4, 37, 23, 4.5, { r: 0.8, bevel: 0 }) + box(-62, -24, 54, 4, 20.5, 10, { r: 1, tone: "hi" });
  o.push(mask("ram", [hull(p, corners(-64, -6, -38, 60, 20, 32))], c.track([[8.8, [0, 0, 0]], [9.5, [0, 38, 0]], [9.8, [0, 38, 0]], [10.6, [0, 0, 0]]], ram)));

  const off: P3 = [-109, 0, 0];
  o.push(mask("in-a", [mouth], c.track([[0.3, off], [1.6, [0, 0, 0]], [3.5, [0, 0, 0]], [5, [158, 0, 0]], [5.4, [158, 0, 0], { alpha: 0, ease: "line" }], [5.45, off, { alpha: 0, ease: "line" }], [T, off, { alpha: 0 }]], branch(false))));
  o.push(mask("in-b", [mouth, over, hole], c.track([[5.5, off], [6.8, [0, 0, 0]], [7.95, [0, 0, 0]], [8.02, [1.6, 0, 0]], [8.1, [-1.6, 0, 0]], [8.18, [1.2, 0, 0]], [8.26, [0, 0, 0]], [8.86, [0, 0, 0]], [9.5, [0, 36, 0]], [9.95, [0, 76, -4], { ease: "line" }], [10.4, [0, 76, -80], { ease: "fall" }], [10.41, [0, 76, -80], { alpha: 0, ease: "line" }], [10.42, off, { alpha: 0, ease: "line" }], [T - 0.01, off, { alpha: 0 }], [T, off]], branch(true))));
  // The bin's near walls.
  o.push(p.sunk(-52, 4, 32, 7, 94, 1.2), c.cue([[10.2, 11.9]], `<path class="f-lamp" d="${p.disc(-62, 7.5, 2.6, 94)}"/>`, "solid", "bad"));

  // Probes under their head.
  for (const [i, x] of probes.entries()) {
    const rod = cyl(x, mid, 1.5, 36, 40, { steps: 16, crease: "none" }) + cyl(x, mid, 4.6, 32, 4, { steps: 26, tone: "hi" }) + cyl(x, mid, 2.6, 36, 2, { steps: 20 });
    const up: P3 = [0, 0, 12], on: P3 = [0, 0, -1.4], stop: P3 = [0, 0, i === 2 ? 2.4 : -1.4], d = i * 0.07;
    o.push(c.track([[1.65 + d, up], [2 + d, on], [2.9, on], [3.2, up], [6.9 + d, up], [7.25 + d, stop], [8.35, stop], [8.65, up]], rod));
  }
  o.push(box(-82, -38, 92, 48, 60, 16, { r: 3, bevel: 1, tone: "hi" }), inset(-79, -35, 86, 42, 2, 76), screws([[-75, -31, 76], [3, -31, 76], [-75, 3, 76], [3, 3, 76]]));
  const ok: Span[][] = [[[2.1, 4.4], [7.4, 10.6]], [[2.35, 4.4], [7.65, 10.6]], [[2.6, 4.4]]];
  for (const [i, x] of probes.entries()) {
    o.push(cyl(x, -14, 5, 76, 3, { steps: 24 }), cyl(x, -14, 2.4, 79, 3, { steps: 16 }));
    const lamp = c.cue(ok[i], `<path class="f-lamp" d="${p.disc(x, 68, 4, 10)}"/>`);
    o.push(i === 2 ? c.cue([[7.9, 10.6]], lamp, "solid", "bad") : lamp, line(p.disc(x, 68, 5.4, 10)));
  }
  o.push(range(5).map((i) => stroke([[10, -30 + i * 6, 64], [10, -30 + i * 6, 72]], "lo", true)).join(""));

  // dev: the housing hides whatever goes in.
  o.push(box(84, -36, 76, 72, 0, 4, { r: 3 }), box(88, -32, 68, 64, 4, 44, { r: 3, tone: "hi", bevel: 1.2 }), inset(91, -29, 62, 58, 2, 48), screws([[96, -24, 48], [148, -24, 48], [148, 24, 48], [96, 24, 48]]));
  o.push(p.words("dev", 94, 32, 29, 12), p.words("branch", 94, 32, 16, 12), range(3).map((i) => c.cue([[4.6 + i * 0.2, 7]], `<path class="f-lamp" d="${p.disc(148, 38 - i * 9, 2.8, 32)}"/>`)).join(""));
  o.push(range(6).map((i) => stroke([[156, -20 + i * 8, 16], [156, -20 + i * 8, 36]], "lo")).join(""));
  o.push(cyl(124, 0, 3.4, 48, 1.6, { steps: 20 }), cyl(124, 0, 1.5, 49.6, 28, { steps: 16, crease: "none" }), face([[124, 0, 76], [124, 20, 72], [124, 20, 61], [124, 0, 63]], "f-flag"));

  const bar = box(67.5, -32, 4, 64, 34, 8, { r: 0.8, tone: "hi" }) + range(6).map((i) => face([[71.5, -28 + i * 10, 34], [71.5, -23 + i * 10, 34], [71.5, -18 + i * 10, 42], [71.5, -23 + i * 10, 42]], "f-stripe")).join("");
  o.push(c.track([[3.1, [0, 0, 0]], [3.6, [0, 0, 14]], [4.9, [0, 0, 14]], [5.4, [0, 0, 0]]], c.cue([[7.9, 10.6]], bar, "ink", "bad")));
  const post = cyl(69.5, 35.5, 3, 58, 5, { steps: 22, bevel: 0.5 });
  o.push(box(64, 30, 11, 12, 0, 4, { r: 1.5 }), box(66, 32, 7, 7, 4, 52, { r: 1, tone: "hi" }), cyl(69.5, 35.5, 2.4, 56, 2, { steps: 18 }), c.cue([[7.9, 10.6]], c.cue([[3.1, 5.2]], post), "solid", "bad"));
  return sheet("line", W, H, o.join(""));
}
