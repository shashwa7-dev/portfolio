import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { shippedCount, starterPack } from "./config";
import { WINDOW } from "./layout";

/** The value of `name` in the first `:root` block of app/globals.css. */
function lightToken(css: string, name: string): string {
  const root = css.match(/:root\s*\{([^}]*)\}/);
  if (!root) throw new Error("no :root block in app/globals.css");
  const m = root[1].match(new RegExp(`(?<![\\w-])${name}:\\s*([^;]+);`));
  if (!m) throw new Error(`${name} not in :root`);
  return m[1].trim();
}

describe("starter pack config", () => {
  it("points at assets that exist", () => {
    const srcs = [starterPack.mascot.src, starterPack.mascot.frost, ...starterPack.bubbles.map((b) => b.src)];
    for (const src of srcs) expect(existsSync(join("public", src)), src).toBe(true);
  });

  it("has unique bubble ids", () => {
    const ids = starterPack.bubbles.map((b) => b.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("has no em-dash in any copy", () => {
    expect(JSON.stringify(starterPack)).not.toContain("—");
  });

  it("counts the shipped bubbles in two digits", () => {
    expect(shippedCount()).toBe("08");
  });

  it("keeps Swoopy and Sloosh the biggest and fills 15 to 25% of the window", () => {
    const area = starterPack.bubbles.reduce((sum, b) => sum + Math.PI * b.r * b.r, 0);
    const fill = area / (WINDOW.w * WINDOW.h);
    expect(fill).toBeGreaterThanOrEqual(0.15);
    expect(fill).toBeLessThanOrEqual(0.25);
    const big = starterPack.bubbles.filter((b) => b.id === "swoopy" || b.id === "sloosh");
    const rest = starterPack.bubbles.filter((b) => b.id !== "swoopy" && b.id !== "sloosh");
    expect(Math.min(...big.map((b) => b.r))).toBeGreaterThan(Math.max(...rest.map((b) => b.r)));
  });

  it("the bubbles fit across the window", () => {
    const biggest = Math.max(...starterPack.bubbles.map((b) => b.r * 2));
    expect(biggest).toBeLessThanOrEqual(WINDOW.w / 2);
  });

  it("mirrors the light tokens", () => {
    const globals = readFileSync(join("app", "globals.css"), "utf8");
    const mod = readFileSync(join("components", "starter-pack", "StarterPack.module.css"), "utf8");
    const pairs: [string, string][] = [
      ["--paper", "--background"],
      ["--ink", "--foreground"],
      ["--window", "--secondary"],
      ["--edge", "--border-strong"],
    ];
    for (const [local, token] of pairs) {
      const m = mod.match(new RegExp(`(?<![\\w-])${local}:\\s*([^;]+);`));
      expect(m, `${local} in module css`).not.toBeNull();
      expect(m![1], local).toContain(`hsl(${lightToken(globals, token)})`);
    }
  });

  it("keeps the frost in step with the mascot (re-run npm run badge:frost)", async () => {
    const sharp = (await import("sharp")).default;
    const m = await sharp(join("public", starterPack.mascot.src)).metadata();
    const f = await sharp(join("public", starterPack.mascot.frost)).metadata();
    expect(m.width! / m.height!).toBeCloseTo(starterPack.mascot.width / starterPack.mascot.height, 2);
    expect(Math.abs(f.width! / f.height! / (m.width! / m.height!) - 1)).toBeLessThan(0.01);
  });

  it("paints the foil, the panel and the button in literals, never site tokens", () => {
    const mod = readFileSync(join("components", "starter-pack", "StarterPack.module.css"), "utf8").toLowerCase();
    // The foil's hues now live in the shared --holo-foil (app/globals.css).
    const globals = readFileSync(join("app", "globals.css"), "utf8").toLowerCase();
    const hues = [
      "#a7b6f4", "#c4a9f3", "#f2a7e3", "#f6eea4", "#bdf1ac", "#92ecd9", "#9ccaf5",
    ];
    for (const h of hues) expect(globals, h).toContain(h);
    expect(mod).toMatch(/background:\s*var\(--holo-foil\)/);
    // Every rule whose selector list names the class, grouped ones included
    // (a plain `\.glint\s*\{` stopped at the grouped `.tint, .foil, .glint`).
    const rules = [...mod.matchAll(/([^{}]+)\{([^}]*)\}/g)].map(([, sel, body]) => ({
      sels: sel.replace(/\/\*[\s\S]*?\*\//g, "").split(",").map((x) => x.trim()),
      body,
    }));
    for (const rule of ["foil", "tint", "glint", "panel", "cta"]) {
      const bodies = rules.filter((r) => r.sels.includes(`.${rule}`)).map((r) => r.body);
      expect(bodies.length, rule).toBeGreaterThan(0);
      // Colours come only from the badge's own literal-backed variables (set on .root); motion tokens are fine.
      for (const body of bodies) expect(body, rule).not.toMatch(/var\(--(?!paper|ink|window|signal|holo-|duration-|ease-)/);
    }
  });

  it("puts the button straight on the blur: no fill behind the panel", () => {
    const mod = readFileSync(join("components", "starter-pack", "StarterPack.module.css"), "utf8");
    const panel = mod.match(/\.panel\s*\{([^}]*)\}/);
    expect(panel).not.toBeNull();
    expect(panel![1]).not.toMatch(/background/);
  });

  it("shows the photo in grayscale (sharp, blur bands, strip frost), the paper still warm", () => {
    const mod = readFileSync(join("components", "starter-pack", "StarterPack.module.css"), "utf8");
    const gray = [...mod.matchAll(/([^{}]+)\{([^}]*)\}/g)]
      .filter(([, , body]) => /filter:\s*grayscale\(1\)/.test(body))
      .flatMap(([, sel]) => sel.replace(/\/\*[\s\S]*?\*\//g, "").split(",").map((x) => x.trim()));
    expect(gray).toEqual(expect.arrayContaining([".figure", ".frost"]));
    expect(gray).not.toContain(".figureLayer");
  });
});
