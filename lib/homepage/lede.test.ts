import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

/**
 * The lede's frosted field (app/globals.css, `[data-cell="lede"]`): a model
 * of its layers, worked out from the CSS itself, so a retuned mix or stop is
 * re-checked. Colours resolve from the theme's tokens (`--signal`,
 * `--background`) and the cell's own `--lede-*` properties; color-mix is
 * done in oklab, premultiplied, as CSS does; gradient stops and layers are
 * blended in sRGB (a close model of the browser). What shows through the
 * glass is the page's paper with the backdrop photo over it at its strongest
 * past the spine (BEHIND_PHOTO), and that photo taken at its worst, pure
 * black or pure white, so the blurred photo can never pull the words under
 * 4.5:1.
 */

const css = readFileSync("app/globals.css", "utf8");

type RGBA = [number, number, number, number];

/** The `{ ... }` after the first `selector` (braces balanced). */
function rule(selector: string): string {
  const at = css.indexOf(selector);
  expect(at, `${selector} is in globals.css`).toBeGreaterThan(-1);
  const open = css.indexOf("{", at);
  let depth = 0;
  for (let i = open; i < css.length; i++) {
    if (css[i] === "{") depth++;
    if (css[i] === "}" && --depth === 0) return css.slice(open + 1, i);
  }
  throw new Error("unbalanced");
}

function props(block: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const m of block.matchAll(/(--[\w-]+):\s*([^;]+);/g)) out[m[1]] = m[2].trim();
  return out;
}

/** Split at commas outside parentheses. */
function split(s: string): string[] {
  const out: string[] = [];
  let depth = 0;
  let cur = "";
  for (const ch of s) {
    if (ch === "(") depth++;
    if (ch === ")") depth--;
    if (ch === "," && depth === 0) {
      out.push(cur.trim());
      cur = "";
    } else cur += ch;
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}

const toLin = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const toGam = (c: number) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);

function toOklab([r, g, b]: number[]): number[] {
  const [R, G, B] = [r, g, b].map(toLin);
  const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B);
  const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B);
  const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

function fromOklab([L, a, b]: number[]): number[] {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ].map((c) => Math.min(1, Math.max(0, toGam(c))));
}

function hsl(h: number, s: number, l: number): RGBA {
  const k = (n: number) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1));
  return [f(0), f(8), f(4), 1];
}

function colour(expr: string, vars: Record<string, string>): RGBA {
  const e = expr.trim();
  const v = e.match(/^var\((--[\w-]+)\)$/);
  if (v) return colour(vars[v[1]], vars);
  if (e === "transparent") return [0, 0, 0, 0];
  if (e === "black") return [0, 0, 0, 1];
  const hex = e.match(/^#([0-9a-f]{6})$/i);
  if (hex) return [0, 2, 4].map((i) => parseInt(hex[1].slice(i, i + 2), 16) / 255).concat(1) as RGBA;
  const rgb = e.match(/^rgb\((\d+) (\d+) (\d+)(?: \/ ([\d.]+))?\)$/);
  if (rgb) return [Number(rgb[1]) / 255, Number(rgb[2]) / 255, Number(rgb[3]) / 255, rgb[4] ? Number(rgb[4]) : 1];
  const h = e.match(/^hsl\(var\((--[\w-]+)\)\)$/);
  if (h) {
    const [hh, ss, ll] = vars[h[1]].split(/\s+/).map(parseFloat);
    return hsl(hh, ss / 100, ll / 100);
  }
  const mix = e.match(/^color-mix\(in oklab, ([\s\S]+)\)$/);
  if (mix) {
    const [a, b] = split(mix[1]);
    const at = a.lastIndexOf(" ");
    const pRaw = a.slice(at + 1);
    const p = parseFloat(pRaw.startsWith("var(") ? vars[pRaw.slice(4, -1)] : pRaw) / 100;
    const A = colour(a.slice(0, at), vars);
    const B = colour(b, vars);
    const alpha = A[3] * p + B[3] * (1 - p);
    if (alpha === 0) return [0, 0, 0, 0];
    const [la, lb] = [toOklab(A), toOklab(B)];
    const lab = [0, 1, 2].map((i) => (la[i] * A[3] * p + lb[i] * B[3] * (1 - p)) / alpha);
    return [...fromOklab(lab), alpha] as RGBA;
  }
  throw new Error(`unmodelled colour: ${e}`);
}

/** Premultiplied interpolation, as CSS gradients do. */
function lerp(a: RGBA, b: RGBA, t: number): RGBA {
  const alpha = a[3] + (b[3] - a[3]) * t;
  if (alpha === 0) return [0, 0, 0, 0];
  return [0, 1, 2].map((i) => (a[i] * a[3] + (b[i] * b[3] - a[i] * a[3]) * t) / alpha).concat(alpha) as RGBA;
}

function over(top: RGBA, under: RGBA): RGBA {
  const a = top[3] + under[3] * (1 - top[3]);
  return [0, 1, 2].map((i) => (top[i] * top[3] + under[i] * under[3] * (1 - top[3])) / a).concat(a) as RGBA;
}

/** One layer's colour at (x, y), both 0 to 1 of the cell. */
function layer(src: string, vars: Record<string, string>): (x: number, y: number) => RGBA {
  const radial = src.match(/^radial-gradient\(ellipse ([\d.]+)% ([\d.]+)% at ([\d.]+)% ([\d.]+)%, ([\s\S]+)\)$/);
  if (radial) {
    const [rx, ry, cx, cy] = radial.slice(1, 5).map((n) => Number(n) / 100);
    const [c0, c1] = split(radial[5]);
    const from = colour(c0.replace(/ 0%$/, ""), vars);
    const end = c1.match(/^(.*) ([\d.]+)%$/)!;
    const to = colour(end[1], vars);
    const r = Number(end[2]) / 100;
    return (x, y) => lerp(from, to, Math.min(1, Math.hypot((x - cx) / rx, (y - cy) / ry) / r));
  }
  const linear = src.match(/^linear-gradient\(\s*to right,([\s\S]+)\)$/);
  if (linear) {
    const stops = split(linear[1]).map((s) => {
      const m = s.match(/^([\s\S]*) ([\d.]+)%$/)!;
      return { c: colour(m[1], vars), at: Number(m[2]) / 100 };
    });
    return (x) => {
      const i = Math.max(0, stops.findIndex((s) => s.at >= x) - 1);
      const [a, b] = [stops[i], stops[Math.min(i + 1, stops.length - 1)]];
      return lerp(a.c, b.c, b.at === a.at ? 0 : (x - a.at) / (b.at - a.at));
    };
  }
  throw new Error(`unmodelled layer: ${src.slice(0, 40)}`);
}

const lum = ([r, g, b]: number[]) => 0.2126 * toLin(r) + 0.7152 * toLin(g) + 0.0722 * toLin(b);
const contrast = (a: number[], b: number[]) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};

const root = props(css.slice(css.indexOf(":root {"), css.indexOf("}", css.indexOf(":root {"))));
const dark = props(rule(".dark,\n  body:has([data-bare]) {"));
const cell = rule('    .home-hero > [data-cell="lede"] {\n      --lede-1');
const darkCell = props(rule('.dark .home-hero > [data-cell="lede"] {'));
const dots = rule('.home-hero > [data-cell="lede"]::before {');
const base = split(cell.match(/\n\s*background:\s*([\s\S]+?);/)![1]);
/**
 * Where the words can be: the lede is 18px, at most 34ch, two lines, a pad
 * in from the top left. In the smallest cell (1024 x 640: 452 x 128px) 34ch
 * of DM Sans runs to about 81% of the width, two lines to 56% of the height.
 */
const TEXT = { w: 0.81, h: 0.56 };
/**
 * The most of the backdrop photo there is behind the lede: the cell starts at
 * L1, past which the photo eases to 30% (the sideways mask), times its 0.9.
 */
const BEHIND_PHOTO = 0.3 * 0.9;

describe("the lede's frosted accent field", () => {
  it.each([
    ["light", { ...root, ...props(cell) }],
    ["dark", { ...root, ...dark, ...props(cell), ...darkCell }],
  ] as const)("%s: every colour the words can cover clears them at 4.5:1, whatever of the photo shows through the glass", (_, vars) => {
    const paint = base.map((l) => layer(l, vars));
    const dot = colour(dots.match(/radial-gradient\(circle, (var\(--lede-dot\))/)![1], vars);
    const mask = dots.match(/mask-image: radial-gradient\(ellipse ([\d.]+)% ([\d.]+)% at ([\d.]+)% ([\d.]+)%, #000 0%, transparent ([\d.]+)%\)/)!;
    const [mrx, mry, mcx, mcy, mr] = mask.slice(1).map((n) => Number(n) / 100);
    const ink = colour("hsl(var(--foreground))", vars);
    let worst = Infinity;
    const paper = colour("hsl(var(--background))", vars);
    const worstBehind = [0, 1].map((g) => over([g, g, g, BEHIND_PHOTO], paper));
    for (const behind of worstBehind) {
      for (let i = 0; i <= 24; i++) {
        for (let j = 0; j <= 24; j++) {
          const [x, y] = [(TEXT.w * i) / 24, (TEXT.h * j) / 24];
          let c = behind;
          for (const p of [...paint].reverse()) c = over(p(x, y), c);
          const m = Math.max(0, 1 - Math.hypot((x - mcx) / mrx, (y - mcy) / mry) / mr);
          c = over([dot[0], dot[1], dot[2], dot[3] * m], c);
          worst = Math.min(worst, contrast(ink, c));
        }
      }
    }
    expect(worst).toBeGreaterThanOrEqual(4.5);
  });

  it("is mixed from the accent, not a palette of its own", () => {
    const mixes = [...cell.matchAll(/color-mix\(in oklab, ([^)]*?)\)/g)].map((m) => m[0]);
    expect(cell).toContain("var(--signal)");
    expect(cell.replace(/rgb\(255 255 255 \/ [\d.]+\)/, "")).not.toMatch(/#[0-9a-f]{3,6}\b|rgb\(/i);
    expect(mixes.length).toBeGreaterThan(0);
  });

  it("stands still: no animation on the field or its dots", () => {
    expect(cell).not.toMatch(/animation|will-change/);
    expect(dots).not.toMatch(/animation|will-change/);
    expect(css).not.toMatch(/lede-blob|lede-drift/);
  });

  it("turns solid, with no blur, under reduce transparency", () => {
    expect(css).toMatch(/prefers-reduced-transparency: reduce\) \{\s*\.home-hero > \[data-cell="lede"\] \{\s*--lede-glass: 100%;\s*-webkit-backdrop-filter: none;\s*backdrop-filter: none;/);
  });

  it("is frosted glass: translucent, over a static backdrop blur", () => {
    expect(cell).toMatch(/--lede-glass:\s*80%/);
    expect(cell).toMatch(/\n\s*backdrop-filter:\s*blur\(24px\) saturate\(160%\);/);
    expect(cell).toMatch(/isolation:\s*isolate/);
  });
});
