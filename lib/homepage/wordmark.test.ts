import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { HERO, INK_REF, MARK, fitMark } from "./grid";

const src = readFileSync("components/home/Wordmark.tsx", "utf8");
const css = readFileSync("app/globals.css", "utf8");

const esc = (t: string) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** The bodies of every rule whose selector, on its own line, is exactly `selector`. */
const rules = (selector: string) =>
  [...css.matchAll(new RegExp(`(?:^|\\n)[ \\t]*${esc(selector)} \\{([^}]*)\\}`, "g"))].map((m) => m[1]);
const has = (selector: string, decl: string) => rules(selector).some((b) => b.includes(decl));

describe("the wordmark's first paint is its final size", () => {
  it("is a server component: no client directive, no observer, no measuring", () => {
    expect(src).not.toMatch(/["']use client["']/);
    expect(src).not.toMatch(/ResizeObserver|useState|useEffect|useRef|canvas|matchMedia|getComputedStyle/);
    expect(src).not.toMatch(/REF_BOX|cellBox|--mark-ratio/);
  });

  it("fits from DM Sans 600's measured ink, not a rough estimate", () => {
    expect(MARK.ink).toEqual({ left: -10, right: 730 });
    expect(MARK.tagWidthAt100).toBe(497.5);
  });
});

describe("the CSS carries the same numbers as fitMark", () => {
  const row = ".home-mark-row";
  const perPx = MARK.perPx.toFixed(4);

  it("derives the per-px width from the measured ink and the tag", () => {
    expect(perPx).toBe("4.6448");
    expect(MARK.perPx).toBeCloseTo((720 / INK_REF) + (497.5 * HERO.tagRatio) / 100, 9);
  });

  it("fits the width: content less the gap, over the per-px width, then the rounded tag takes its room", () => {
    expect(has(row, `--fit: calc((100cqw - var(--s-4)) / ${perPx});`)).toBe(true);
    expect(has(row, `--tag: round(nearest, calc(var(--fit) * ${HERO.tagRatio}), 1px);`)).toBe(true);
    expect(has(row, `--mark: min(var(--fit), calc((100cqw - ${MARK.tagWidthAt100 / 100} * var(--tag) - var(--s-4)) / ${(MARK.ink.left + MARK.ink.right) / INK_REF}));`)).toBe(true);
  });

  it("rounds the tag only where round() parses; elsewhere the unrounded tag stands", () => {
    expect(rules(row).some((b) => b.includes(`--tag: calc(var(--fit) * ${HERO.tagRatio});`))).toBe(true);
    const guarded = css.match(/@supports \(width: round\(nearest, 1px, 1px\)\) \{\s*\.home-mark-row \{([^}]*)\}/);
    expect(guarded?.[1]).toContain(`--tag: round(nearest, calc(var(--fit) * ${HERO.tagRatio}), 1px);`);
    // The phone strip's rounded height is guarded the same way, its plain height outside.
    expect(css).toMatch(/@supports \(width: round\(nearest, 1px, 1px\)\) \{\s*\.home-hero > \[data-cell="strip"\] \{\s*height: round\(var\(--phone-strip\), 1px\);/);
  });

  it("keeps lineHeight as ascent plus drop", () => {
    expect(MARK.ascent + MARK.drop).toBeCloseTo(MARK.lineHeight, 9);
  });

  it("caps the desktop size by the cell's content height", () => {
    const cap = `--fit: min(calc((100cqw - var(--s-4)) / ${perPx}), calc(100cqh / ${MARK.lineHeight}));`;
    expect(css).toContain(cap);
  });

  it("sets the word and the tag on one baseline, the ink (not the box) at the edge", () => {
    expect(has(".home-mark-word", "font-size: var(--mark);")).toBe(true);
    expect(has(".home-mark-word", `margin-inline-start: ${MARK.ink.left / INK_REF}em;`)).toBe(true);
    expect(has(".home-mark-tag", "font-size: var(--tag);")).toBe(true);
    expect(has(row, "align-items: baseline;")).toBe(true);
    expect(has(row, "justify-content: space-between;")).toBe(true);
    expect(has(row, "column-gap: var(--s-4);")).toBe(true);
    expect(has(row, "white-space: nowrap;")).toBe(true);
    expect(has(row, `line-height: ${MARK.lineHeight};`)).toBe(true);
    expect(css).toContain(`calc(var(--pad) - ${MARK.lineShift} * var(--mark))`);
    expect(css).toContain(`margin-bottom: calc(-${MARK.lineShift} * var(--mark));`);
  });

  it("makes the cell a size container on desktop and an inline-size one below", () => {
    const cell = '.home-hero > [data-cell="wordmark"]';
    expect(rules(cell).some((b) => b.includes("container-type: size;"))).toBe(true);
    expect(rules(cell).some((b) => b.includes("container-type: inline-size;"))).toBe(true);
  });

  it("weighs the tag 300 from 1024px and 400 below", () => {
    expect(has(".home-mark-tag", "font-weight: 400;")).toBe(true);
    expect(has(".home-mark-tag", "font-weight: 300;")).toBe(true);
  });

  /** The CSS formulas, in TS: what the browser computes for the word's size and the tag's. */
  const cssMark = (w: number, h: number) => {
    const pad = HERO.pad * w;
    const cw = (1 - HERO.spine) * w - 2 * pad;
    const ch = HERO.rows.mark * Math.max(h, HERO.minHeight) - 1 - 2 * pad;
    const gap = 32;
    const fit = Math.min((cw - gap) / MARK.perPx, ch / (MARK.ascent + MARK.drop));
    const tag = Math.round(fit * HERO.tagRatio);
    const mark = Math.min(fit, (cw - (MARK.tagWidthAt100 / 100) * tag - gap) / ((MARK.ink.right + MARK.ink.left) / INK_REF));
    return { cw, ch, pad, gap, mark, tag };
  };

  it.each([
    [1024, 640],
    [1440, 900],
    [1920, 1080],
    [2560, 1080],
    [2560, 640],
  ])("equals fitMark at %ix%i", (w, h) => {
    const c = cssMark(w, h);
    const { word, tag } = fitMark(
      { ink: MARK.ink, tagWidthAt100: MARK.tagWidthAt100 },
      { from: c.pad, to: c.pad + c.cw, gap: c.gap, maxSize: c.ch / (MARK.ascent + MARK.drop) },
    );
    expect(c.mark).toBeCloseTo(word.size, 1);
    expect(c.tag).toBe(tag.size);
    expect(tag.weight).toBe(300);
  });
});

it("applies the resting wave at both sizes",()=>{
 const source=readFileSync("components/home/Wordmark.tsx","utf8");
 expect(source).toContain('scale="0.042"');
 expect(source).toContain("0.004 0.03");
 expect(css).toContain("url(#wave)");
});
