import { readFileSync } from "node:fs";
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

  it("is masked by a radial gradient that is gone before the box's edges", () => {
    const r = rule(sel);
    expect(r).toMatch(/mask-image:\s*radial-gradient\(/);
    expect(r).toMatch(/transparent 100%\)/);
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
