import { readFileSync } from "node:fs";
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

describe("the timeline key's type and room", () => {
  const key = matrix.slice(matrix.indexOf("function MatrixKey"));
  const para = key.match(/<p [^>]*className="([^"]+)"/)![1];

  it("sets its words in DM Sans at text-ui, not in mono at text-meta", () => {
    expect(para).toContain("matrix-key");
    expect(para).toContain("text-ui");
    expect(para).not.toContain("font-mono");
    expect(para).not.toContain("text-meta");
    const span = key.match(/<span className="([^"]+)">\{startYear\}/)![1];
    expect(span).not.toContain("font-mono");
  });

  it("spaces items by tokens: --s-3 between items, --s-1 between rows and from the dot", () => {
    const k = rule("\n  .matrix-key {");
    expect(k).toMatch(/column-gap:\s*var\(--s-3\)/);
    expect(k).toMatch(/row-gap:\s*var\(--s-1\)/);
    const item = rule(".matrix-key [data-key] {");
    expect(item).toMatch(/gap:\s*var\(--s-1\)/);
    expect(item).toMatch(/align-items:\s*center/);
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
