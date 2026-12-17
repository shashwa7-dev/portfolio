import { describe, expect, it } from "vitest";
import { caseStudies } from "@/lib/caseStudies";
import { drawFigure, figureLoop, figureSteps } from "./index";

const figures = caseStudies.map((s) => ({ slug: s.slug, found: s.body.flatMap((b) => (b.kind === "figure" ? [b.figure] : [])) }));

describe("the case study figures", () => {
  it("gives every story its own drawings", () => {
    expect(figures.map((f) => [f.slug, f.found.map((x) => x.name)])).toEqual([
      ["sloosh", ["two-door-press"]],
      ["spacelab", ["marble-run"]],
      ["shared-workspaces", ["one-card"]],
      ["gallery-tiles", ["size-check", "load-walls"]],
      ["frontend-tests", ["inspection-line"]],
    ]);
  });

  for (const { slug: story, found } of figures) for (const figure of found) {
    const slug = `${story}, ${figure.name}`;
    const art = drawFigure(figure.name);
    it(`${slug}: has a line for every step the drawing has, and words for anyone who can't see it`, () => {
      expect(figure.steps).toHaveLength(figureSteps(figure.name) ?? 0);
      for (const words of [figure.title, figure.caption, figure.alt, ...figure.steps]) expect(words).toMatch(/^[A-Z].*\w[.]?$/);
      expect(new Set(figure.steps).size).toBe(figure.steps.length);
    });
    it(`${slug}: gives every moving part a pose at every step, and lights parts only at real steps`, () => {
      for (const [, style] of art.matchAll(/class="f-move[^"]*" style="([^"]*)"/g)) expect(style.match(/--p\d:/g)).toHaveLength(figure.steps.length);
      for (const [, on] of art.matchAll(/data-on="([^"]*)"/g)) for (const n of on.split(" ").filter(Boolean)) expect(Number(n)).toBeLessThan(figure.steps.length);
    });
    it(`${slug}: gives a travelling part stops whose times run from 0 to 1 in order`, () => {
      for (const [, run] of art.matchAll(/data-run="([^"]*)"/g)) {
        const times = (JSON.parse(run.replace(/&quot;/g, '"')) as number[][]).map((s) => s[2]);
        expect(times[0]).toBe(0);
        expect(times.at(-1)).toBe(1);
        expect(times).toEqual([...times].sort((a, b) => a - b));
      }
    });
    const loop = figureLoop(figure.name);
    if (loop) {
      it(`${slug}: runs on one clock with no seam`, () => {
        expect(loop.lines[0]).toBe(0);
        expect(loop.lines).toEqual([...loop.lines].sort((a, b) => a - b));
        expect(loop.rest).toBeLessThan(loop.length);
        for (const [, track] of art.matchAll(/data-track='([^']*)'/g)) {
          const stops = JSON.parse(track) as number[][], times = stops.map((s) => s[0]);
          expect([times[0], times.at(-1)]).toEqual([0, 1]);
          expect(times).toEqual([...times].sort((a, b) => a - b));
        }
        for (const [, cue] of art.matchAll(/data-cue='([^']*)'/g))
          for (const [from, to] of JSON.parse(cue) as number[][]) {
            expect(from).toBeLessThan(to);
            expect(to).toBeLessThanOrEqual(loop.length);
          }
      });
    }
    it(`${slug}: is sound markup, in the site's colours, with ids of its own`, () => {
      expect(art).not.toMatch(/NaN|undefined|Infinity/);
      expect(art).not.toMatch(/#[0-9a-f]{3,8}\b(?=[";])/i);
      const ids = [...art.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]);
      expect(new Set(ids).size).toBe(ids.length);
      for (const [, used] of art.matchAll(/url\(#([^)]+)\)/g)) expect(ids).toContain(used);
    });
  }
  it("loops every process, and asks for a press only where there is a choice", () => {
    expect(figures.filter((f) => f.found.some((x) => x.choose)).map((f) => f.slug)).toEqual(["sloosh"]);
    for (const f of figures.flatMap((x) => x.found)) if (f.choose) expect(f.choose.pins).toHaveLength(f.steps.length);
  });
  it("shares no id between two figures", () => {
    const ids = figures.flatMap((f) => f.found).flatMap((f) => [...drawFigure(f.name).matchAll(/ id="([^"]+)"/g)].map((m) => m[1]));
    expect(new Set(ids).size).toBe(ids.length);
  });
});
