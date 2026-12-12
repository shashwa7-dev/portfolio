import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const css = readFileSync("app/globals.css", "utf8");
const cta = readFileSync("components/home/GetInTouch.tsx", "utf8");

describe("the hero's profile buttons, beside Copy email", () => {
  const row = cta.slice(cta.indexOf('className="hero-cta-row"'));

  it("sit in the buttons' wrapper, so the badge clears them too, on the copy button's row", () => {
    expect(cta.indexOf("data-badge-clear")).toBeGreaterThan(-1);
    expect(cta.indexOf('className="hero-cta-row"')).toBeGreaterThan(cta.indexOf("Get in touch\n"));
    expect(row.indexOf("<CopyEmailButton")).toBeGreaterThan(-1);
    expect(row.indexOf("<CopyEmailButton")).toBeLessThan(row.indexOf("socialLinks.map"));
  });

  it("are tactile icon Buttons, never hand-rolled: secondary, size icon (36px)", () => {
    expect(row).toMatch(/<Button key=\{name\} asChild variant="secondary" size="icon">/);
  });

  it("link every profile from socialLinks by its mark, named for screen readers, in a new tab", () => {
    expect(row).toContain("SOCIAL_ICONS[name]");
    expect(row).toMatch(/target="_blank" rel="noopener noreferrer" aria-label=\{name\}/);
    expect(row).toMatch(/<Icon aria-hidden \/>/);
  });

  it('label the copy button "Copy email" at every width, so the row fits the identity cell at 1024px', () => {
    expect(cta).toMatch(/<CopyEmailButton size="default" \/>/);
  });

  it("share a row --s-1 apart; below 1024px Get in touch spans the column and the copy button takes the rest", () => {
    expect(css).toMatch(/\.hero-cta-row \{\s*display: flex;\s*flex-wrap: wrap;\s*gap: var\(--s-1\);/);
    expect(css).toMatch(/\.hero-ctas > \.hero-cta-row \{ flex-basis: 100%; \}/);
    expect(css).toMatch(/\.hero-cta-row > :first-child \{ flex-grow: 1; \}/);
  });
});
