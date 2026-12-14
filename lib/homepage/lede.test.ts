import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";

const css = readFileSync("app/globals.css", "utf8");
const photo = css.match(/\[data-cell="lede"\]::before\s*\{([^}]+)\}/)![1];

it("keeps the race image behind the intro copy only", () => {
  expect(photo).toContain('url("/home/backdrop-race.webp")');
  expect(existsSync("public/home/backdrop-race.webp")).toBe(true);
  expect(css.match(/backdrop-race\.webp/g)).toHaveLength(1);
  expect(photo).toContain("z-index: -1");
  expect(photo).toContain("filter: blur");
});

it("keeps white copy legible over even a pure white highlight in the lower half", () => {
  expect(css).toMatch(/\[data-cell="lede"\] \{[^}]*color: #fff;/);
  const stops = [...photo.matchAll(/rgb\((\d+) (\d+) (\d+) \/ (\d+)%\)/g)];
  expect(stops).toHaveLength(2);
  expect(photo).toContain(") 50%,");
  for (const stop of stops) {
    const [r, g, b, percent] = stop.slice(1).map(Number);
    const alpha = percent / 100;
    const linear = (c: number) => ((1 - alpha + alpha * c / 255 + 0.055) / 1.055) ** 2.4;
    const luminance = 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
    expect(1.05 / (luminance + 0.05)).toBeGreaterThanOrEqual(4.5);
  }
});

it("removes the image when reduced transparency is requested", () => {
  expect(css).toMatch(/prefers-reduced-transparency: reduce\) \{\s*\.home-hero > \[data-cell="lede"\]::before \{ content: none;/);
});
