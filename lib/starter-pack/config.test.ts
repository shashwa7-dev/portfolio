import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { starterPack } from "./config";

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
    const srcs = [starterPack.mascot.src, starterPack.mascot.frost];
    for (const src of srcs) expect(existsSync(join("public", src)), src).toBe(true);
  });

  it("has no em-dash in any copy", () => {
    expect(JSON.stringify(starterPack)).not.toContain("—");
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

  it("paints the foil and the strip in literals, never site tokens", () => {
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
    for (const rule of ["foil", "tint", "glint"]) {
      const bodies = rules.filter((r) => r.sels.includes(`.${rule}`)).map((r) => r.body);
      expect(bodies.length, rule).toBeGreaterThan(0);
      // Colours come only from the badge's own literal-backed variables (set on .root); motion tokens are fine.
      for (const body of bodies) expect(body, rule).not.toMatch(/var\(--(?!paper|ink|window|signal|holo-|duration-|ease-)/);
    }
  });

  it("shows the photo in grayscale (sharp, strip frost), the paper still warm", () => {
    const mod = readFileSync(join("components", "starter-pack", "StarterPack.module.css"), "utf8");
    const gray = [...mod.matchAll(/([^{}]+)\{([^}]*)\}/g)]
      .filter(([, , body]) => /filter:\s*grayscale\(1\)/.test(body))
      .flatMap(([, sel]) => sel.replace(/\/\*[\s\S]*?\*\//g, "").split(",").map((x) => x.trim()));
    expect(gray).toEqual(expect.arrayContaining([".figure", ".frost"]));
    expect(gray).not.toContain(".figureLayer");
  });
});
