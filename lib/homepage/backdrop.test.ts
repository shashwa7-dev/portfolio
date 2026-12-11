import { readFileSync } from "node:fs";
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

  it("is drawn only from 1024px, static and grayscale", () => {
    const r = rule(sel);
    const media = css.slice(0, css.indexOf(sel)).match(/@media [^{]+/g)!.at(-1);
    expect(media).toBe("@media (width >= 1024px) ");
    expect(r).toContain("grayscale(1)");
    expect(r).toContain("mask-image");
    expect(r).toContain("pointer-events: none");
    expect(r).not.toMatch(/blur/);
  });

  it("is anchored to the hero's bottom left, on the strip's top edge, sized by the hero's height", () => {
    const r = rule(sel);
    expect(r).toContain("position: absolute");
    expect(r).toMatch(/left:\s*0/);
    expect(r).toMatch(/bottom:\s*calc\(var\(--hero-h\) \* 0\.105\)/);
    expect(r).toMatch(/height:\s*calc\(var\(--hero-h\) \* 0\.895\)/);
    expect(r).toMatch(/width:\s*auto/);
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

  it("is a lazy, decorative, non-priority image", () => {
    expect(hero).toContain("/home/backdrop-kitchen.webp");
    expect(hero).toMatch(/alt=""/);
    expect(hero).toMatch(/aria-hidden/);
    expect(hero).toMatch(/loading="lazy"/);
    expect(hero).toMatch(/decoding="async"/);
    expect(hero).not.toMatch(/priority/);
  });

  it("is hidden below 1024px", () => {
    expect(css).toMatch(/\.home-backdrop\s*\{\s*display:\s*none/);
  });
});
