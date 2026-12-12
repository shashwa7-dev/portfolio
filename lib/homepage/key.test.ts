import { readFileSync } from "node:fs";
import { HERO } from "./grid";
import { describe, expect, it } from "vitest";

const css = readFileSync("app/globals.css", "utf8");
const matrix = readFileSync("components/home/Matrix.tsx", "utf8");

/** The text of the `{ ... }` that follows the first `selector` (braces balanced). */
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

describe("the timeline key, set as the timeline's head", () => {
  const key = matrix.slice(matrix.indexOf("function MatrixKey"));
  const cls = (name: string) => key.match(new RegExp(`className="(${name}[^"]*)"`))![1];

  it("has no meta row: the title and the items only", () => {
    expect(key).not.toMatch(/matrix-key-head|SectionGlyph|a dot a month/);
    expect(css).not.toContain(".matrix-key-head");
  });

  it("names the span in a one-line Doto title", () => {
    expect(cls("matrix-key-title")).toContain("font-dot");
    expect(key).toMatch(/matrix-key-title[^>]*>\{startYear\} to now</);
    const t = rule("\n  .matrix-key-title {");
    expect(t).toMatch(/font-size:\s*var\(--fs-title\)/);
    expect(t).toMatch(/line-height:\s*1;/);
    expect(t).toMatch(/white-space:\s*nowrap/);
  });

  it("sets the items in words, DM Sans at text-ui, on one line --s-2 apart", () => {
    const items = cls("matrix-key-items");
    expect(items).toContain("text-ui");
    expect(items).not.toContain("font-mono");
    const r = rule(".matrix-key-items {");
    expect(r).toMatch(/column-gap:\s*var\(--s-2\)/);
    expect(r).toMatch(/flex-wrap:\s*wrap/);
    const item = rule(".matrix-key [data-key] {");
    expect(item).toMatch(/gap:\s*var\(--s-1\)/);
    expect(item).toMatch(/align-items:\s*center/);
  });

  it("stacks the title and the items --s-1 apart", () => {
    const k = rule("\n  .matrix-key {");
    expect(k).toMatch(/flex-direction:\s*column/);
    expect(k).toMatch(/gap:\s*var\(--s-1\)/);
  });

  it("fits the title to the key cell's width and keeps the whole key in the backdrop's clear foot from 1024px", () => {
    const fit = rule(".home-hero .matrix-key-title {").replace(/\s+/g, " ");
    // Width: 11 Doto characters at 0.6em, in the key cell less a pad each side.
    expect(fit).toContain(`calc(((100cqw + 2 * var(--pad)) * ${HERO.spine} / ${(1 - HERO.spine).toFixed(3)} - 2 * var(--pad)) / 6.6)`);
    // Height: the photo is (1 - strip) of the hero, its bottom 14% clear.
    const foot = Number(css.match(/linear-gradient\(to top, transparent (\d+)%/)![1]) / 100;
    expect(fit).toContain(
      `calc(var(--hero-h) * ${1 - HERO.rows.strip} * ${foot} - 1.4 * var(--fs-ui) - var(--s-1) - var(--pad))`,
    );
    expect(fit).toMatch(/min\( var\(--fs-title\),/);
  });

  it("keeps each dot at least one matrix cell, and legible beside 14px text", () => {
    const svg = rule(".matrix-key svg {");
    expect(svg).toMatch(/width:\s*max\(var\(--mx-pitch\),/);
    expect(svg).toMatch(/height:\s*max\(var\(--mx-pitch\),/);
  });

  it("still lights an item from the hero's focus", () => {
    expect(css).toContain('[data-hero][data-focus="work"] [data-key="work"]');
    expect(css).toContain('[data-hero][data-focus="span"] [data-key="span"]');
  });
});
