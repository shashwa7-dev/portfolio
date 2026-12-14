import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { statArt } from "./clips";

it.each(statArt)("provides standalone motion-safe artwork for %s", path => {
  const svg = readFileSync("public" + path, "utf8");
  expect(svg).toContain('viewBox="0 0 240 240"');
  expect(svg).toContain("@media (prefers-reduced-motion: no-preference)");
  const still = readFileSync("public" + path.replace(".svg", "-still.svg"), "utf8");
  expect(still).toBe(svg.replace(/@media[^]*?<\/style>/, "</style>"));
  expect(svg).not.toMatch(/NaN|Infinity/);
  for (const [, id] of svg.matchAll(/(?:href="|url\()#([\w-]+)/g)) {
    expect(svg).toContain(`id="${id}"`);
  }
});
