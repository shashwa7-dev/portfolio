import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { starterPack } from "./config";
import { CARD, FIGURE } from "./layout";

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

  it("paints the foil, the strip and the social icons in literals, never site tokens", () => {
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
    for (const rule of ["foil", "tint", "glint", "social"]) {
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

  describe("the social icons", () => {
    const mod = readFileSync(join("components", "starter-pack", "StarterPack.module.css"), "utf8");
    const rootBlock = mod.match(/\.root\s*\{([^}]*)\}/)![1];
    const literal = (name: string) => rootBlock.match(new RegExp(`(?<![\\w-])${name}:\\s*([^;]+?);`))![1];
    const rgb = (hsl: string): [number, number, number] => {
      const [h, sat, l] = hsl.match(/hsl\(([\d.]+) ([\d.]+)% ([\d.]+)%/)!.slice(1).map(Number);
      const a = (sat / 100) * Math.min(l / 100, 1 - l / 100);
      const f = (n: number) => {
        const k = (n + h / 30) % 12;
        return Math.round(255 * (l / 100 - a * Math.max(-1, Math.min(k - 3, Math.min(9 - k, 1)))));
      };
      return [f(0), f(8), f(4)];
    };
    const lum = ([r, g, b]: number[]) => {
      const c = (v: number) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
      return 0.2126 * c(r) + 0.7152 * c(g) + 0.0722 * c(b);
    };
    const ratio = (a: number, b: number) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    const paper = rgb(literal("--paper"));
    const ink = rgb(literal("--ink"));
    const chipAlpha = Number(literal("--chip").match(/\/\s*([\d.]+)\)/)![1]);
    /** The icon (paper) over the chip (translucent ink) over a photo pixel of grey level v. */
    const iconContrast = (v: number) => ratio(lum(paper), lum(ink.map((k) => chipAlpha * k + (1 - chipAlpha) * v)));

    it("are paper-white, not ink, on an ink chip made of the badge's own literals", () => {
      expect(mod.match(/\.social\s*\{([^}]*)\}/)![1]).toMatch(/color:\s*var\(--paper\)/);
      expect(literal("--chip")).toMatch(/^hsl\(35 9% 11% \/ 0\.55\)$/);
      expect(literal("--chip-hover")).toMatch(/^hsl\(35 9% 11% \/ [\d.]+\)$/);
    });

    it("meet 3:1 against the darkest and the lightest pixel of the photo behind them, and even against white", async () => {
      expect(iconContrast(255)).toBeGreaterThanOrEqual(3);
      const sharp = (await import("sharp")).default;
      const { data, info } = await sharp(join("public", starterPack.mascot.src)).removeAlpha().raw().toBuffer({ resolveWithObject: true });
      // The socials column: top 8, right 2, three 52-unit boxes 2 apart, a chip inset 8 in each (StarterPack.module.css).
      const grey = (x: number, y: number) => {
        const px = Math.min(info.width - 1, Math.floor((x / FIGURE.w) * info.width));
        const py = Math.min(info.height - 1, Math.floor((y / FIGURE.h) * info.height));
        const i = (py * info.width + px) * info.channels;
        return Math.round(0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]);
      };
      const cx = CARD.w - 2 - 26;
      let lo = 255;
      let hi = 0;
      for (const cy of [34, 88, 142]) {
        for (let y = cy - 18; y <= cy + 18; y++) {
          for (let x = cx - 18; x <= cx + 18; x++) {
            if ((x - cx) ** 2 + (y - cy) ** 2 > 18 ** 2) continue;
            lo = Math.min(lo, grey(x, y));
            hi = Math.max(hi, grey(x, y));
          }
        }
      }
      expect(iconContrast(lo)).toBeGreaterThanOrEqual(3);
      expect(iconContrast(hi)).toBeGreaterThanOrEqual(3);
    });
  });
});
