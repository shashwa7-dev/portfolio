import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import Demo from "@/components/blog/media/Demo";
import Loop from "@/components/blog/media/Loop";
import Still from "@/components/blog/media/Still";

const html = (el: Parameters<typeof renderToStaticMarkup>[0]) => renderToStaticMarkup(el);
const video = { src: "/clip.mp4", poster: "/clip.webp", width: "1280", height: "720", caption: "It loads in one go." };

describe("Still", () => {
  it("serves a GIF as itself, chipped, as an image", () => {
    const out = html(createElement(Still, { src: "/a.gif", alt: "A thing moving", width: "400", height: "300", caption: "It moves." }));
    expect(out).toMatch(/<img[^>]*src="\/a\.gif"/);
    expect(out).not.toContain("/_next/image");
    expect(out).toContain('<span class="post-media-chip">gif</span>');
    expect(out).toContain('data-count="image"');
  });
  it("knows a GIF behind a query string", () => {
    const out = html(createElement(Still, { src: "/a.gif?v=2", alt: "A thing moving", width: "400", height: "300", caption: "It moves." }));
    expect(out).not.toContain("/_next/image");
  });
  it("gives a plain still no chip", () => {
    const out = html(createElement(Still, { src: "/a.webp", alt: "A thing", width: "400", height: "300", caption: "It sits." }));
    expect(out).not.toContain("post-media-chip");
  });
  it("needs alt text", () => {
    expect(() => html(createElement(Still, { src: "/a.webp", alt: "", width: "400", height: "300", caption: "c" }))).toThrow(/alt/);
  });
});

describe("Loop", () => {
  const out = html(createElement(Loop, video));
  it("is a silent lazy loop with a toggle, counted as video", () => {
    expect(out).toMatch(/<video[^>]*preload="none"/);
    expect(out).toMatch(/<video[^>]*loop/);
    expect(out).toMatch(/<video[^>]*muted/);
    expect(out).toContain('aria-label="Play It loads in one go."');
    expect(out).toContain('<span class="post-media-chip">loop</span>');
    expect(out).toContain('data-count="video"');
  });
});

describe("Demo", () => {
  const out = html(createElement(Demo, video));
  it("downloads nothing before the press", () => {
    expect(out).not.toContain("<video");
    expect(out).toContain('aria-label="Play video: It loads in one go."');
    expect(out).toContain('<span class="post-media-chip">video</span>');
  });
});

describe("media input", () => {
  for (const [name, Component] of [["Still", Still], ["Loop", Loop], ["Demo", Demo]] as const) {
    const props = { ...video, alt: "x" };
    it(`${name} refuses an empty caption or a bad size`, () => {
      expect(() => html(createElement(Component as typeof Still, { ...props, caption: "" }))).toThrow(/caption/);
      expect(() => html(createElement(Component as typeof Still, { ...props, width: "abc" }))).toThrow(/width="abc"/);
    });
  }
  it("numbers only figures that ask for it", () => {
    const css = readFileSync(resolve(__dirname, "../../app/globals.css"), "utf8");
    const counted = css.match(/counter-increment: (figure|video|image);/g) ?? [];
    expect(counted).toHaveLength(3);
    expect(css).not.toMatch(/figure\.code[^{]*\{[^}]*counter-increment/);
  });
});
