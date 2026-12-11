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

describe("the key cell's kitchen backdrop", () => {
  it("is drawn only from 1024px, static and grayscale", () => {
    const sel = ".home-hero .home-backdrop {";
    const r = rule(sel);
    const media = css.slice(0, css.indexOf(sel)).match(/@media [^{]+/g)!.at(-1);
    expect(media).toBe("@media (width >= 1024px) ");
    expect(r).toContain("grayscale(1)");
    expect(r).toContain("mask-image");
    expect(r).toContain("pointer-events: none");
    expect(r).toContain("object-fit: cover");
    expect(r).not.toMatch(/blur/);
  });

  it("goes with the key cell, which the phone layout hides", () => {
    const phone = css.slice(css.indexOf('.home-hero > [data-cell="key"] {\n      display: none;'));
    expect(phone.length).toBeLessThan(css.length);
  });

  it("fades out behind the key so its text keeps the page's own contrast", () => {
    const r = rule(".home-hero .home-backdrop {");
    // transparent from the cell's foot up past the key's band
    expect(r).toMatch(/transparent\s+0/);
    expect(r).toMatch(/transparent\s+2\d%/);
  });

  it("is a lazy, decorative, non-priority image in the key cell", () => {
    expect(hero).toContain("/home/backdrop-kitchen.webp");
    expect(hero).toMatch(/alt=""/);
    expect(hero).toMatch(/loading="lazy"/);
    expect(hero).toMatch(/decoding="async"/);
    expect(hero).not.toMatch(/priority/);
  });
});
