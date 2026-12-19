import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import Figure from "@/components/blog/figures/Figure";
import FigureSvg from "@/components/blog/figures/FigureSvg";
import { collectParts, partOutside } from "@/components/blog/figures/parts";
import CodeBlock from "@/components/blog/CodeBlock";
import { duration, ease, stagger } from "@/lib/motionVariants";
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
  it("strokes solid lines on and uncovers dashed ones the way they run, capping the delay", () => {
    expect(out).toMatch(/<line[^>]*pathLength="1"[^>]*fig-draw/);
    expect(out).toMatch(/<line[^>]*fig-dash fig-reveal fig-reveal-[rldu][^>]*--i:12/);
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
  it("keeps text and arrowheads unstroked by the tone rules (which are .post-prose .fig-svg .fig-x)", () => {
    expect(css).toMatch(/\.post-prose \.fig-svg text\[class\] \{\s*stroke: hsl\(var\(--card\)\);/);
    expect(css).toContain(".post-prose .fig-svg path.fig-head { stroke: none; }");
  });
  it("plays by position, so a tall figure still plays", async () => {
    const { DRAW_ROOT_MARGIN } = await import("./drawIn");
    expect(DRAW_ROOT_MARGIN).toBe("0px 0px -35% 0px");
  });
  it("frames the drawing like a project card: the shell, the white card, then a foot with the count, Replay and the speeds; then the caption", async () => {
    const { DrawnFigure } = await import("@/components/blog/figures/Figure");
    const out = html(createElement(DrawnFigure, { caption: "C.", where: "x", count: "4 steps" }, createElement("p", null, "art")));
    expect(out).toMatch(/^<figure[^>]*><div class="fig-shell"><div class="fig-card"><div[^>]*class="fig-art"/);
    expect(out.indexOf("fig-card")).toBeLessThan(out.indexOf("fig-art"));
    expect(out.indexOf("fig-art")).toBeLessThan(out.indexOf("fig-foot"));
    expect(out.indexOf("4 steps")).toBeLessThan(out.indexOf("Replay"));
    expect(out.indexOf("Replay")).toBeLessThan(out.indexOf("<figcaption"));
    expect(out.match(/aria-pressed="true"/g)).toHaveLength(1);
    expect(out).toContain('aria-label="Drawing speed"');
    // The foot sits on the shell, under the card, not inside it.
    expect(out).toContain('art</p></div></div><div class="fig-foot">');
    expect(out).toMatch(/0\.5x.*1x.*2x/);
  });
  it("keeps the count when reduced motion removes the controls", () => {
    expect(css).toMatch(/@media \(prefers-reduced-motion: reduce\) \{\s*\.post-prose \.fig-controls \{\s*display: none;/);
    expect(css).not.toMatch(/\.fig-count[^{]*\{[^}]*display: none/);
  });
  it("labels captions in small uppercase mono with no colon", () => {
    expect(css).toContain('content: "Figure " counter(figure);');
    expect(css).toContain('content: "Video " counter(video);');
    expect(css).toContain('content: "Image " counter(image);');
    expect(css).toMatch(/\.post-fig > figcaption::before \{[^}]*uppercase/);
  });
  it("draws lines on an even curve, uncovers dashed lines the way they run, and lands heads late", () => {
    
    expect(css).toContain(`--ease-figure-draw: cubic-bezier(${ease.figureDraw.join(", ")});`);
    expect(css).toMatch(/stroke-dashoffset calc\(var\(--duration-figure-draw\) \/ var\(--figure-speed, 1\)\) var\(--ease-figure-draw\)/);
    for (const [dir, inset] of [["r", "0 100% 0 0"], ["l", "0 0 0 100%"], ["d", "0 0 100% 0"], ["u", "100% 0 0 0"]]) {
      expect(css).toContain(`.fig-reveal-${dir} { clip-path: inset(${inset}); }`);
    }
    expect(css).toMatch(/\.fig-head \{\s*transition: opacity[^}]*transition-delay: calc\(\(var\(--i, 0\) \* var\(--figure-step\) \+ var\(--duration-figure-draw\) \* 0\.75\)/);
  });
  it("divides the draw-in's durations and delays by the reader's speed", () => {
    expect(css).toContain("calc(var(--duration-figure-draw) / var(--figure-speed, 1))");
    expect(css).toContain("calc(var(--i, 0) * var(--figure-step) / var(--figure-speed, 1))");
  });
  it("names the figure when a caption is missing", () => {
    expect(() => html(createElement(Figure, { caption: "", where: 'Flow "T"' }))).toThrow(/^Flow "T": caption/);
  });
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
  it("frames a code fence like a drawn figure: the head on the shell, then the code in the white card", () => {
    const out = html(createElement(CodeBlock, null, createElement("code", { className: "language-ts" }, "const a = 1;")));
    expect(out).toMatch(/^<figure class="code"[^>]*><div class="code-head">.*<\/div><div class="code-card"><pre/);
    expect(css).toMatch(/\.post-prose figure\.code \{\s*@apply rounded-xl border border-border-strong bg-elevated p-0\.5 sm:p-1;/);
    expect(css).toMatch(/\.post-prose \.code-card \{\s*@apply [^;]*rounded-lg bg-card/);
  });
  it("gives a code fence no number", () => {
    const out = html(createElement(CodeBlock, null, createElement("code", { className: "language-ts" }, "const a = 1;")));
    expect(out).toContain('class="code"');
    expect(out).not.toContain("data-count");
  });
});

describe("direction", () => {
  it("names the way a line runs on its longer axis", async () => {
    const { direction } = await import("@/components/blog/figures/FigureSvg");
    expect(direction({ x1: 0, y1: 0, x2: 10, y2: 2 })).toBe("r");
    expect(direction({ x1: 10, y1: 0, x2: 0, y2: 0 })).toBe("l");
    expect(direction({ x1: 0, y1: 0, x2: 1, y2: 10 })).toBe("d");
    expect(direction({ x1: 0, y1: 10, x2: 0, y2: 0 })).toBe("u");
  });
});
