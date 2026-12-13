import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import config from "../../tailwind.config";
import { CLIP_GAP_MS, CLIP_LEAD_MS, COPY_HOLD_MS, DOT_BOOT_STEP_MS, duration, ease } from "../motionVariants";

const css = readFileSync("app/globals.css", "utf8");

/** Every `{ ... }` body whose selector (text before the brace) matches `selector`, with its enclosing @media prelude or "". */
function blocks(selector: RegExp): { media: string; body: string }[] {
  const out: { media: string; body: string }[] = [];
  const walk = (src: string, media: string) => {
    let i = 0;
    while (i < src.length) {
      const open = src.indexOf("{", i);
      if (open < 0) break;
      let depth = 1;
      let j = open + 1;
      while (j < src.length && depth > 0) {
        if (src[j] === "{") depth++;
        else if (src[j] === "}") depth--;
        j++;
      }
      const prelude = src.slice(i, open).replace(/\/\*[\s\S]*?\*\//g, "").trim();
      const body = src.slice(open + 1, j - 1);
      if (prelude.startsWith("@media")) walk(body, prelude.replace(/^@media\s*/, ""));
      else if (prelude.startsWith("@")) walk(body, media);
      else if (selector.test(prelude)) out.push({ media, body });
      i = j;
    }
  };
  walk(css, "");
  return out;
}

function readVar(selector: RegExp, name: string, media = ""): string {
  for (const b of blocks(selector).filter((x) => x.media === media)) {
    const m = b.body.match(new RegExp(`(?<![\\w-])${name}:\\s*([^;]+);`));
    if (m) return m[1].trim();
  }
  throw new Error(`${name} not found for ${selector} ${media}`);
}
const ROOT = /^:root$/;
const DARK = /^\.dark,\s*body:has\(\[data-bare\]\)$/;
const rootVar = (name: string, o: { media?: string } = {}) => readVar(ROOT, name, o.media);
const darkVar = (name: string) => readVar(DARK, name);
const v = (theme: string, name: string) => (theme === "dark" ? darkVar(name) : rootVar(name));

function rgb(c: string): [number, number, number] {
  c = c.trim();
  if (c.startsWith("#")) return [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255) as [number, number, number];
  const m = c.replace(/^hsl\(|\)$/g, "").split(/[\s/]+/).filter(Boolean);
  const h = parseFloat(m[0]);
  const s = parseFloat(m[1]) / 100;
  const l = parseFloat(m[2]) / 100;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => l - a * Math.max(-1, Math.min((n + h / 30) % 12 - 3, Math.min(9 - ((n + h / 30) % 12), 1)));
  return [f(0), f(8), f(4)];
}
function lum(c: string): number {
  const [r, g, b] = rgb(c).map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(a: string, b: string): number {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

describe("homepage grid tokens", () => {
  it("pins spearmint in both themes", () => {
    expect(rootVar("--signal")).toBe("#087068");
    expect(darkVar("--signal")).toBe("#22c7ad");
  });

  it.each(["light", "dark"])("%s text tokens clear 4.5:1 on the background", (theme) => {
    for (const fg of ["--signal", "--subtle", "--muted-foreground"]) {
      expect(contrast(v(theme, fg), v(theme, "--background")), fg).toBeGreaterThanOrEqual(4.5);
    }
    expect(contrast(v(theme, "--strip-fg"), v(theme, "--strip-bg"))).toBeGreaterThanOrEqual(4.5);
    expect(contrast(v(theme, "--tip-fg"), v(theme, "--tip-bg"))).toBeGreaterThanOrEqual(4.5);
    expect(contrast(v(theme, "--tip-dim"), v(theme, "--tip-bg"))).toBeGreaterThanOrEqual(4.5);
  });

  it("mirrors the new motion tokens in CSS", () => {
    expect(duration.swap).toBe(0.16);
    expect(rootVar("--duration-swap")).toBe("160ms");
    expect(duration.strip).toBe(75);
    expect(rootVar("--duration-strip")).toBe("75s");
    expect(duration.dotBoot).toBe(0.24);
    expect(rootVar("--duration-dot-boot")).toBe("240ms");
    expect(DOT_BOOT_STEP_MS).toBe(11);
    expect(rootVar("--dot-boot-step")).toBe("11ms");
    expect(duration.clipDot).toBe(0.24);
    expect(rootVar("--duration-clip-dot")).toBe("240ms");
    expect(duration.clipPulse).toBe(2.4);
    expect(rootVar("--duration-clip-pulse")).toBe("2.4s");
    expect(CLIP_LEAD_MS).toBe(300);
    expect(rootVar("--clip-lead")).toBe("300ms");
    expect(CLIP_GAP_MS).toBe(260);
    expect(rootVar("--clip-gap")).toBe("260ms");
    expect(COPY_HOLD_MS).toBe(1600);
    // The phone strip's loop: 30s a run holds its drift near 21px/s since the strip was halved (see motionVariants.ts).
    expect(duration.ticker).toBe(30);
    expect(rootVar("--duration-ticker")).toBe("30s");
    expect("drift" in ease).toBe(false);
    expect("holoDrift" in duration).toBe(false);
  });

  it("adds the three-face type keys and the wordmark tracking", () => {
    const ext = config.theme!.extend as Record<string, Record<string, unknown>>;
    expect(Object.keys(ext.fontSize)).toEqual(expect.arrayContaining(["meta", "ui", "body", "row", "title", "numeral"]));
    expect(ext.letterSpacing.wordmark).toBe("-0.045em");
    expect(rootVar("--fs-meta", { media: "(width >= 1024px)" })).toBe("12px");
    expect(rootVar("--fs-meta")).toBe("clamp(9.5px, 2.821vw, 12.1px)");
  });

  it("wires the dot face and the colour keys", () => {
    const ext = config.theme!.extend as Record<string, Record<string, unknown>>;
    expect(JSON.stringify(ext.fontFamily.dot)).toContain("var(--font-label)");
    expect(JSON.stringify(ext.fontFamily.dot)).toContain('\\"wght\\" 900');
    expect(JSON.stringify(ext.colors.signal)).toContain("--signal");
    expect(JSON.stringify(ext.colors.line)).toContain("--line");
  });

  it("draws the stat clips from tokens, in motion-safe rules, resting off screen", () => {
    const fill = (sel: RegExp) => readVar(sel, "fill");
    expect(fill(/^\.clip-on$/)).toBe("hsl(var(--foreground))");
    expect(fill(/^\.clip-on\[data-sig\]$/)).toBe("var(--signal)");
    expect(fill(/^\.clip-off$/)).toBe("var(--dot-off)");

    const frames = (name: string) => css.match(new RegExp(`@keyframes ${name}\\s*\\{([\\s\\S]*?\\n  \\})`))?.[1] ?? "";
    const entrance = frames("clip-dot");
    expect(entrance).toMatch(/opacity/);
    expect(entrance).toMatch(/transform/);
    expect(entrance.replace(/opacity|transform|from|to|[\s{}:;0-9.()a-z%,]/g, "")).toBe("");
    expect(frames("clip-pulse")).toMatch(/fill-opacity/);
    expect(frames("clip-pulse")).not.toMatch(/(?<!fill-)opacity:\s|transform/);

    const G = "body:not(:has(.no-script))";
    const motion = "(prefers-reduced-motion: no-preference)";
    const exact = (sel: string) => new RegExp(`^${sel.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`);
    const rule = (sel: string) => {
      const hit = blocks(exact(sel)).find((b) => b.media === motion);
      if (!hit) throw new Error(`no motion-safe rule for ${sel}`);
      return hit.body;
    };
    const ENTER = "clip-dot var(--duration-clip-dot) var(--ease-out)";
    const PULSE = "clip-pulse var(--duration-clip-pulse) ease-in-out infinite";
    const load = `${G} .stat-clip[data-play="load"] .clip-on`;
    const replay = `${G} .stat-clip[data-play="replay"] .clip-on`;
    expect(rule(load)).toContain(ENTER);
    expect(rule(load)).toContain("animation-delay: calc(var(--clip-start) + var(--t))");
    expect(rule(replay)).toContain(ENTER);
    expect(rule(replay)).toContain("animation-delay: var(--t)");
    // The signal dot enters, then pulses.
    for (const sel of [`${load}[data-sig]`, `${replay}[data-sig]`]) {
      expect(rule(sel)).toContain(ENTER);
      expect(rule(sel)).toContain(PULSE);
    }

    // The boot-off return drops the entrance, keeps the pulse.
    const off = `${G} [data-boot="off"] .stat-clip[data-play="load"] .clip-on`;
    expect(rule(off)).toContain("animation: none");
    expect(rule(`${off}[data-sig]`)).toContain(PULSE);
    expect(rule(`${off}[data-sig]`)).not.toContain("clip-dot");

    // Off screen or a hidden tab: the clips and the matrix's "now" pulse rest.
    const idle = blocks(
      /^\[data-hero\]\[data-idle\] \.matrix \.lit,\s*\[data-hero\]\[data-idle\] \.stat-clip \.clip-on,\s*\[data-hero\]\[data-idle\] \.strip-track$/,
    );
    expect(idle).toHaveLength(1);
    expect(idle[0].body).toContain("animation-play-state: paused !important");
    expect(idle[0].media).toBe("");
    // Without JavaScript nothing sets data-idle, so the "now" pulse is simply off.
    const noScript = blocks(/^body:has\(\.no-script\) \.matrix \.lit\[data-kind="now"\]$/);
    expect(noScript).toHaveLength(1);
    expect(noScript[0].body).toContain("animation: none");
    // The strip's own pause (hover, click) is untouched.
    expect(css).toContain(".strip[data-paused] .strip-track {");

    expect(readVar(/^\.stat-clip$/, "width", "")).toBe("56px");
    expect(readVar(/^\.stat-clip$/, "width", "(width < 1024px)")).toBe("40px");
  });
});

describe("the LED strip and the readable year glyphs", () => {
  const hsl = (t: string) => `hsl(${t})`;
  const stripBlock = css.slice(css.indexOf("/* The strip: a slow drift"), css.indexOf("/* ── Homepage stats and timeline"));

  it("pins the light year glyph colours", () => {
    expect(rootVar("--dot-year")).toBe("hsl(35 10% 68%)");
    expect(rootVar("--dot-year-strong")).toBe("hsl(35 9% 56%)");
  });

  it.each(["light", "dark"])("%s year glyphs read, and ship dots stay above them", (theme) => {
    const bg = hsl(v(theme, "--background"));
    const year = contrast(v(theme, "--dot-year"), bg);
    const strong = contrast(v(theme, "--dot-year-strong"), bg);
    expect(year).toBeGreaterThanOrEqual(2.1);
    expect(year).toBeLessThanOrEqual(2.6);
    expect(strong).toBeGreaterThanOrEqual(3.0);
    expect(strong).toBeLessThanOrEqual(3.6);
    expect(contrast(hsl(v(theme, "--foreground")), bg)).toBeGreaterThan(strong);
  });

  it.each(["light", "dark"])("%s strip: lit and warm white words clear 4.5:1", (theme) => {
    expect(v(theme, "--strip-lit")).toBe("#22c7ad");
    expect(contrast(v(theme, "--strip-lit"), v(theme, "--strip-bg"))).toBeGreaterThanOrEqual(4.5);
    expect(contrast(v(theme, "--strip-fg"), v(theme, "--strip-bg"))).toBeGreaterThanOrEqual(4.5);
    expect(v(theme, "--strip-led-off")).toMatch(/^hsl\(/);
  });

  it("sets the words in the dot face, uppercase, over a gradient dot grid", () => {
    const set = stripBlock.match(/\.strip-set\s*\{[^}]*text-transform[^}]*\}/)?.[0] ?? "";
    expect(readFileSync("components/home/Strip.tsx", "utf8")).toMatch(/className="strip-set font-dot"/);
    expect(set).toMatch(/text-transform:\s*uppercase/);
    expect(set).toMatch(/letter-spacing:\s*0\.02em/);
    expect(stripBlock).toMatch(/\.strip\s*\{[^}]*radial-gradient\(/);
    expect(stripBlock).not.toMatch(/url\(/);
    // Hover pauses the drift only on hover devices: a tap leaves :hover stuck.
    expect(stripBlock).toMatch(/@media \(hover: hover\) \{\s*\.strip:hover \.strip-track \{\s*animation-play-state: paused;/);
    expect(stripBlock).not.toMatch(/\.strip:hover \.strip-track,/);
    // Reduce transparency drops the fades' blur.
    expect(stripBlock).toMatch(/prefers-reduced-transparency: reduce\) \{\s*\.strip::before,\s*\.strip::after \{\s*-webkit-backdrop-filter: none;/);
    // The one filter: the blur fades at both ends (Shashwat, 2026-12-12),
    // a small backdrop blur on the two edge boxes. Nothing else filters.
    const fades = stripBlock.match(/\.strip::before,\s*\.strip::after\s*\{[^}]*\}/)?.[0] ?? "";
    expect(fades).toMatch(/\n\s*backdrop-filter:\s*blur\(3px\)/);
    expect(fades).toMatch(/width:\s*var\(--strip-fade\)/);
    expect(stripBlock.replace(fades, "").replace(/backdrop-filter: none;/g, "")).not.toMatch(/filter:/);
    expect(stripBlock).not.toMatch(/animation:[^;]*text-shadow|@keyframes[^{]*\{[^}]*text-shadow/);
  });

  it("draws the year glyphs larger", () => {
    expect(readFileSync("components/home/Matrix.tsx", "utf8")).toMatch(/const R_GLYPH = 2\.3;/);
  });
});
