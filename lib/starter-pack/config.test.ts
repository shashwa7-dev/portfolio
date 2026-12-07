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
      ["--count", "--muted-foreground"],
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

  it("paints the foil and the mark in literal hues, never site tokens", () => {
    const mod = readFileSync(join("components", "starter-pack", "StarterPack.module.css"), "utf8").toLowerCase();
    const hues = [
      "#a7b6f4", "#c4a9f3", "#f2a7e3", "#f6eea4", "#bdf1ac", "#92ecd9", "#9ccaf5",
      "#5b6fe0", "#8a5fe0", "#d94fbf", "#cdb22a", "#4fbf6f", "#1fb8a8", "#3f97e0",
    ];
    for (const h of hues) expect(mod, h).toContain(h);
    for (const rule of ["foil", "foilDeep", "markFoil", "tint", "glint"]) {
      const body = mod.match(new RegExp(`\\.${rule.toLowerCase()}\\s*\\{([^}]*)\\}`));
      expect(body, rule).not.toBeNull();
      expect(body![1], rule).not.toContain("var(--");
    }
  });
});
