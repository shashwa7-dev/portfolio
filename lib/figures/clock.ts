import * as k from "@/lib/iso/kit";
import type { P3, Pen } from "./pen";

/**
 * A looping figure's clock. Every part carries its own keys, in seconds, over
 * one shared length, and ends where it began (or out of sight), so the loop
 * has no seam. LoopFigure plays `data-track` and `data-turn` and switches
 * `data-lit` from `data-cue`.
 *
 * The server draws everything as it stands at `rest`, so the picture makes
 * sense without JavaScript and under reduced motion.
 */
export type Key = [time: number, by: P3, how?: { ease?: "move" | "line" | "fall"; alpha?: number }];
export type Span = [from: number, to: number];
type Stop = [time: number, x: number, y: number, alpha: number, ease: string];

const round = (n: number, by = 10) => Math.round(n * by) / by;

export function clock(p: Pen, length: number, rest: number) {
  /** `from` starts this part's own loop that many seconds in. */
  const emit = (stops: Stop[], body: string, from = 0) => {
    const all = [...stops];
    if (all[0][0] > 0) all.unshift([0, ...(all[0].slice(1, 4) as [number, number, number]), "line"]);
    const end = all[all.length - 1];
    if (end[0] < length) all.push([length, end[1], end[2], end[3], "line"]);
    const now = (rest - from + length) % length;
    const next = Math.max(1, all.findIndex((s) => s[0] > now)), a = all[next - 1], b = all[next];
    const part = b[0] > a[0] ? (now - a[0]) / (b[0] - a[0]) : 0;
    const [x, y, alpha] = [1, 2, 3].map((i) => round((a[i] as number) + ((b[i] as number) - (a[i] as number)) * part));
    const track = all.map(([t, sx, sy, sa, e]) => [round(t / length, 1e4), round(sx), round(sy), sa, e]);
    return `<g class="f-track"${from ? ` data-from="${from}"` : ""} data-track='${JSON.stringify(track)}' style="transform:translate(${x}px,${y}px)${alpha < 1 ? `;opacity:${alpha}` : ""}">${body}</g>`;
  };
  const track = (keys: Key[], body: string, from = 0) =>
    emit(keys.map(([t, by, how]) => [t, ...(k.axisVector(p.P, by) as [number, number]), how?.alpha ?? 1, how?.ease ?? "move"]), body, from);

  const lit = (spans: Span[]) => ` data-cue='${JSON.stringify(spans)}'${spans.some(([a, b]) => rest >= a && rest < b) ? " data-lit" : ""}`;
  /** Takes the accent during these spans, or red for something that failed. */
  const cue = (spans: Span[], body: string, kind: "solid" | "tint" | "ink" = "solid", hue: "good" | "bad" = "good") =>
    `<g class="f-lit" data-kind="${kind}" data-hue="${hue}"${lit(spans)}>${body}</g>`;
  /** There only during these spans. */
  const when = (spans: Span[], body: string) => `<g class="f-show"${lit(spans)}>${body}</g>`;

  /** A ball that runs through screen points at one speed, seen only on its way. */
  const ball = (from: number, to: number, points: [number, number][], r = 4.4, start = 0) => {
    const lengths = points.map((q, i) => (i ? Math.hypot(q[0] - points[i - 1][0], q[1] - points[i - 1][1]) : 0));
    const total = lengths.reduce((a, b) => a + b, 0), [x0, y0] = points[0];
    let gone = 0;
    const run = points.map(([x, y], i): Stop => [from + (to - from) * ((gone += lengths[i]) / total), x - x0, y - y0, 1, "line"]);
    const [, x, y] = run[run.length - 1];
    return emit([[0, 0, 0, 0, "line"], [from, 0, 0, 0, "line"], ...run, [to + 0.01, x, y, 0, "line"]], `<circle class="f-marble" cx="${round(x0)}" cy="${round(y0)}" r="${r}"/>`, start);
  };
  return { track, cue, when, ball };
}

/** The screen outline around world points: what a tunnel's mouth or a bin lets you see. */
export function hull(p: Pen, points: P3[]) {
  const sorted = points.map((q) => p.at(q) as [number, number]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const half = (list: [number, number][]) => {
    const out: [number, number][] = [];
    for (const q of list) {
      while (out.length > 1) {
        const [a, b] = out.slice(-2);
        if ((b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]) > 0) break;
        out.pop();
      }
      out.push(q);
    }
    return out.slice(0, -1);
  };
  return `M${[...half(sorted), ...half([...sorted].reverse())].map(([x, y]) => `${round(x)} ${round(y)}`).join("L")}Z`;
}
/** The eight corners of a world box. */
export const corners = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number): P3[] =>
  [x0, x1].flatMap((x) => [y0, y1].flatMap((y) => [z0, z1].map((z): P3 => [x, y, z])));
/** Shows `body` only inside these outlines. */
export const mask = (id: string, outlines: string[], body: string) =>
  `<clipPath id="ID-${id}">${outlines.map((d) => `<path d="${d}"/>`).join("")}</clipPath><g clip-path="url(#ID-${id})">${body}</g>`;
