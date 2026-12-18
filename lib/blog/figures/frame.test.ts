import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import Figure from "@/components/blog/figures/Figure";
import FigureSvg from "@/components/blog/figures/FigureSvg";
import { collectParts, partOutside } from "@/components/blog/figures/parts";
import CodeBlock from "@/components/blog/CodeBlock";
import { duration, stagger } from "@/lib/motionVariants";
import type { Layout } from "./marks";

const css = readFileSync(resolve(__dirname, "../../../app/globals.css"), "utf8");
const html = (el: Parameters<typeof renderToStaticMarkup>[0]) => renderToStaticMarkup(el);

describe("Figure", () => {
  it("numbers itself as a figure and carries its caption", () => {
    const out = html(createElement(Figure, { caption: "It works." }, createElement("svg")));
    expect(out).toContain('data-count="figure"');
    expect(out).toMatch(/<figcaption>It works\.<\/figcaption>/);
  });
  it("refuses an empty caption", () => {
    expect(() => html(createElement(Figure, { caption: " " }, "x"))).toThrow(/caption/);
  });
});

describe("FigureSvg", () => {
  const layout: Layout = {
    width: 268,
    height: 40,
    marks: [
      { type: "line", x1: 0, y1: 10, x2: 100, y2: 10, tone: "ink", order: 0 },
      { type: "line", x1: 0, y1: 20, x2: 100, y2: 20, tone: "soft", dashed: true, order: 20 },
    ],
  };
  const out = html(createElement(FigureSvg, { layout, title: "Two lines", variant: "narrow" }));
  it("is one image with a title", () => {
    expect(out).toContain('role="img"');
    expect(out).toContain("<title>Two lines</title>");
    expect(out).toContain('viewBox="0 0 268 40"');
  });
  it("strokes solid lines on and fades dashed ones, capping the delay", () => {
    expect(out).toMatch(/<line[^>]*pathLength="1"[^>]*fig-draw/);
    expect(out).toMatch(/<line[^>]*fig-dash fig-fade[^>]*--i:12/);
  });
});

describe("collectParts", () => {
  const Step = partOutside("Step", "Flow");
  it("reads each part's props in order", () => {
    const parts = collectParts(
      [createElement(Step, { key: 1, label: "a" }), "\n", createElement(Step, { key: 2, label: "b", accent: true })],
      [Step],
      'Flow "T"'
    );
    expect(parts.map((p) => p.props.label)).toEqual(["a", "b"]);
    expect(parts[1].props.accent).toBe(true);
  });
  it("refuses anything else inside", () => {
    expect(() => collectParts([createElement("p", { key: 1 }, "x")], [Step], 'Flow "T"')).toThrow(/Flow "T": only <Step>/);
  });
  it("fails a part rendered on its own", () => {
    expect(() => html(createElement(Step))).toThrow(/<Step> must sit inside <Flow>/);
  });
});

describe("figure CSS", () => {
  it("mirrors the draw-in tokens", () => {
    expect(css).toContain(`--duration-figure-draw: ${duration.figureDraw * 1000}ms;`);
    expect(css).toContain(`--figure-step: ${Math.round(stagger.figure * 1000)}ms;`);
  });
  it("numbers figures, videos and images separately", () => {
    expect(css).toMatch(/\.post-prose \{\s*counter-reset: figure video image;/);
    for (const kind of ["figure", "video", "image"]) {
      expect(css).toContain(`.post-prose .post-fig[data-count="${kind}"] > figcaption::before`);
    }
  });
  it("gives a code fence no number", () => {
    const out = html(createElement(CodeBlock, null, createElement("code", { className: "language-ts" }, "const a = 1;")));
    expect(out).toContain('class="code"');
    expect(out).not.toContain("data-count");
  });
});
