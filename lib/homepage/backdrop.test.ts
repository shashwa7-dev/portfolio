import { readFileSync } from "node:fs";
import { join } from "node:path";
import sharp, { type Sharp } from "sharp";
import { BACKDROP_BLUR, BACKDROP_SRC, renderBackdropBlur, type BackdropBlurLevel } from "./backdropBlur";
import { HERO } from "./grid";
import { describe, expect, it } from "vitest";

const css = readFileSync("app/globals.css", "utf8");
const hero = readFileSync("components/home/Hero.tsx", "utf8");

/** The text of the `{ ... }` that follows `selector` (first match, braces balanced). */
function rule(selector: string): string {
  const at = css.indexOf(selector);
  expect(at, `${selector} is in globals.css`).toBeGreaterThan(-1);
  const open = css.indexOf("{", at);
  let depth = 0;
  for (let i = open; i < css.length; i++) {
    if (css[i] === "{") depth++;
    if (css[i] === "}" && --depth === 0) return css.slice(open, i + 1);
  }
  throw new Error("unbalanced");
}

describe("the first screen's kitchen backdrop", () => {
  const sel = ".home-hero .home-backdrop {";

  it("is drawn only from 1024px, static and in colour", () => {
    const r = rule(sel);
    const media = css.slice(0, css.indexOf(sel)).match(/@media [^{]+/g)!.at(-1);
    expect(media).toBe("@media (width >= 1024px) ");
    expect(r).not.toContain("grayscale(");
    expect(r).toContain("mask-image");
    expect(r).toContain("pointer-events: none");
    expect(r).not.toMatch(/blur/);
    expect(css.slice(css.indexOf(sel), css.indexOf('[data-cell="wordmark"]', css.indexOf(sel)))).not.toMatch(/(?<![-\w])blur\(/);
  });

  it("is anchored to the hero's bottom left, on the strip's top edge, sized by the hero's height", () => {
    const r = rule(sel);
    expect(r).toContain("position: absolute");
    expect(r).toMatch(/left:\s*0/);
    expect(r).toMatch(/bottom:\s*calc\(var\(--hero-h\) \* 0\.0525\)/);
    expect(r).toMatch(/height:\s*calc\(var\(--hero-h\) \* 0\.9475\)/);
    expect(r).toMatch(/width:\s*calc\(var\(--hero-h\) \* 0\.9475 \* 900 \/ 1029\)/);
  });

  it("reads L1 from the sheet, not the viewport, on the spine's fraction", () => {
    const at = css.indexOf("--l1:");
    expect(at, "--l1 is declared").toBeGreaterThan(-1);
    const decl = css.slice(at, css.indexOf(";", at));
    expect(decl).toBe(`--l1: calc(min(100vw, var(--sheet-max)) * ${HERO.spine})`);
    expect(css.match(/--l1:/g)).toHaveLength(1);
    expect(rule(sel)).not.toMatch(/30\.3vw/);
  });

  it("is masked by an ellipse, a fade past the spine and a clear foot, all intersected", () => {
    const r = rule(sel);
    expect(r).toMatch(/mask-image:\s*radial-gradient\(ellipse 70% 90% at 20% 100%/);
    expect(r).toMatch(/transparent 100%\)/);
    expect(r).toContain("linear-gradient(to right, #000 calc(var(--l1) * 0.7), rgb(0 0 0 / 0.3) var(--l1))");
    expect(r).toContain("linear-gradient(to top, transparent 14%, #000 30%)");
    expect(r).toContain("mask-composite: intersect");
  });

  it("is 0.9 opaque in both themes (the contrast floor held by the task report's measurements), with no dark override", () => {
    expect(rule(sel)).toMatch(/opacity:\s*0\.9;/);
    expect(css).not.toMatch(/\.dark \.home-hero \.home-backdrop/);
  });

  it("sits below every cell's content, hairlines and the badge: z-index -1 in the hero's own stacking context", () => {
    expect(rule(sel)).toMatch(/z-index:\s*-1;/);
    const hero = css.slice(css.indexOf("@media (width >= 1024px) {\n    .home-hero {"));
    expect(rule(hero.slice(hero.indexOf(".home-hero {")) )).toContain("isolation: isolate");
  });

  it("is the hero's own first child, not a cell's, and the key cell is empty", () => {
    expect(hero.indexOf('className="home-backdrop"')).toBeLessThan(hero.indexOf('data-cell="identity"'));
    expect(hero).toMatch(/<div data-cell="key" aria-hidden className="home-cell" \/>/);
  });

  it("is a wrapper of four lazy, decorative, non-priority images, blurriest first and the sharp photo last", () => {
    expect(hero).toMatch(/<div aria-hidden className="home-backdrop">/);
    expect(hero).toContain('["-b3", "-b2", "-b1", ""]');
    expect(hero).toContain("/home/backdrop-kitchen${suffix}.webp");
    expect(hero).toMatch(/alt=""/);
    expect(hero).toMatch(/loading="lazy"/);
    expect(hero).toMatch(/decoding="async"/);
    expect(hero).not.toMatch(/priority/);
  });

  it("keeps him sharp and blurs only the fading edges, each softer copy reaching further out on all three edges", () => {
    const band = (n: number) => {
      const r = rule(`.home-hero .home-backdrop > :nth-child(${n}) {`);
      const v = (name: string) => Number(r.match(new RegExp(`--${name}:\\s*([\\d.]+)`))![1]);
      return { r0: v("r0"), r1: v("r1"), x0: v("x0"), x1: v("x1"), y0: v("y0"), y1: v("y1") };
    };
    // The copy stack's bottom (child 1) has no mask: it shows everywhere the wrapper's mask lets it.
    expect(css).not.toMatch(/home-backdrop > :nth-child\(1\)/);
    const [b2, b1, sharp] = [2, 3, 4].map(band);
    // His face sits at about 67% of the ellipse and his hood's top at about
    // 76%: the sharp copy is fully opaque past his face and still mostly
    // there at the hood.
    expect(sharp.r0).toBeGreaterThanOrEqual(72);
    for (const [inner, outer] of [[sharp, b1], [b1, b2]]) {
      expect(outer.r0).toBeGreaterThan(inner.r0);
      expect(outer.r1).toBeGreaterThan(inner.r1);
      expect(outer.x1).toBeGreaterThan(inner.x1);
      expect(outer.y0).toBeLessThan(inner.y0);
    }
    for (const b of [b2, b1, sharp]) {
      expect(b.r1).toBeGreaterThan(b.r0);
      expect(b.x1).toBeGreaterThan(b.x0);
      expect(b.y1).toBeGreaterThan(b.y0);
      // Every band ends inside the wrapper's own fade: the ellipse's edge
      // (100%) and its clear foot (14%).
      expect(b.r1).toBeLessThanOrEqual(100);
      expect(b.y0).toBeGreaterThanOrEqual(14 - 2);
    }
    const masked = rule(".home-hero .home-backdrop > img:not(:first-child) {");
    expect(masked).toMatch(/-webkit-mask-image:\s*radial-gradient\(ellipse 70% 90% at 20% 100%, #000 var\(--r0\)/);
    expect(masked).toMatch(/\n\s*mask-image:\s*radial-gradient\(ellipse 70% 90% at 20% 100%, #000 var\(--r0\)/);
    expect(masked).toContain("linear-gradient(to right, #000 calc(var(--l1) * var(--x0)), transparent calc(var(--l1) * var(--x1)))");
    expect(masked).toContain("linear-gradient(to top, transparent var(--y0), #000 var(--y1))");
    expect(masked).toContain("mask-composite: intersect");
    expect(rule(".home-hero .home-backdrop > img {")).toContain("inset: 0");
  });
});

describe("the backdrop's pre-blurred copies", () => {
  /** A copy of the current photo differs by about 1 to 2; a mirrored photo by far more. */
  const DRIFT = 6;
  async function difference(a: Sharp, b: Sharp): Promise<number> {
    const [x, y] = await Promise.all([a.ensureAlpha().raw().toBuffer(), b.ensureAlpha().raw().toBuffer()]);
    expect(x.length).toBe(y.length);
    let sum = 0;
    for (let i = 0; i < x.length; i++) sum += Math.abs(x[i] - y[i]);
    return sum / x.length;
  }

  for (const level of Object.keys(BACKDROP_BLUR) as BackdropBlurLevel[]) {
    const { sigma, file } = BACKDROP_BLUR[level];
    it(`${level} is the current photo, blurred (re-run npm run home:backdrop-blur if not)`, async () => {
      expect(await difference(renderBackdropBlur(BACKDROP_SRC, sigma), sharp(join(file)))).toBeLessThan(DRIFT);
    });
  }

  it("would notice a changed photo of the same size", async () => {
    const moved = await sharp(BACKDROP_SRC).flop().toBuffer();
    const { sigma, file } = BACKDROP_BLUR.soft;
    expect(await difference(renderBackdropBlur(moved, sigma), sharp(file))).toBeGreaterThan(DRIFT);
  });
});

describe("the first screen's kitchen backdrop (small screens)", () => {
  it("is hidden below 1024px", () => {
    expect(css).toMatch(/\.home-backdrop\s*\{\s*display:\s*none/);
  });
});
