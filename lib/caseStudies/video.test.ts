import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import CompareSlider from "@/components/case-study/CompareSlider";
import CompareStills from "@/components/case-study/CompareStills";
import DemoVideo from "@/components/case-study/DemoVideo";
import { compares, homeCompare, spacelabClips } from "./media";

const slider = renderToStaticMarkup(createElement(CompareSlider, { compare: compares.spaces }));
const demo = renderToStaticMarkup(createElement(DemoVideo, { clip: spacelabClips[0] }));
const tags = (html: string, name: string) => html.match(new RegExp(`<${name}\\b[^>]*>`, "g")) ?? [];

describe("before it plays (reduced motion, no JavaScript, slow network)", () => {
  it.each([["slider", slider, 2], ["demo", demo, 1]] as const)("%s shows lazy stills and loads no video", (_n, html, count) => {
    expect(tags(html, "video")).toHaveLength(count);
    for (const v of tags(html, "video")) {
      expect(v).toContain('preload="none"');
      expect(v).toContain("loop");
      expect(v).toContain("muted");
      expect(v).toContain("playsInline");
      expect(v).not.toContain("autoplay");
      expect(v).not.toContain("poster"); // a poster attribute downloads at once
    }
    const stills = tags(html, "img").filter((i) => i.includes("posters"));
    expect(stills).toHaveLength(count);
    for (const i of tags(html, "img")) expect(i).toContain('loading="lazy"');
  });
  it("offers a play button by name", () => {
    expect(demo).toContain('aria-label="Play Execution"');
    expect(slider).toContain('aria-label="Play Spaces"');
  });
});

describe("the comparison handle", () => {
  const input = tags(slider, "input")[0];
  it("is a labelled slider with a spoken value, starting in the middle", () => {
    expect(input).toContain('type="range"');
    expect(input).toContain('value="50"');
    expect(input).toContain('aria-label="Compare Spaces in ShopOS and Sloosh"');
    expect(input).toContain('aria-valuetext="50% ShopOS, 50% Sloosh"');
  });
  it("marks each side with its product's logo, as decoration beside the name", () => {
    const logos = tags(slider, "img").filter((i) => i.includes("images"));
    expect(logos).toHaveLength(2);
    expect(logos[0]).toContain("sloosh.png"); // the right side is drawn first, under the left
    expect(logos[1]).toContain("shopos.jpeg");
    for (const i of logos) expect(i).toContain('alt=""');
  });
  it("keeps each name with its own screen, in the ink that reads on it", () => {
    const at = (s: string) => slider.indexOf(s);
    // The left side is clipped by the handle, so its name is wiped with it.
    expect([at(">Sloosh<"), at("clip-path"), at(">ShopOS<"), at("<input")]).toEqual(
      [at(">Sloosh<"), at("clip-path"), at(">ShopOS<"), at("<input")].sort((a, b) => a - b),
    );
    expect(slider).toMatch(/data-screen="dark"[^]*>Sloosh<[^]*data-screen="light"[^]*>ShopOS</);
    expect(slider).not.toContain("gradient");
  });
  it("lets a finger scroll the page vertically", () => {
    expect(input).toContain("touch-pan-y");
  });
  it("is a captioned figure with both sides labelled", () => {
    expect(slider).toMatch(/^<figure/);
    expect(slider).toContain("<figcaption");
    expect(slider).toContain(">ShopOS<");
    expect(slider).toContain(">Sloosh<");
  });
});

describe("the screenshot comparison", () => {
  const html = renderToStaticMarkup(createElement(CompareStills, { compare: homeCompare }));
  it("uses the same handle over two described, lazy images, with nothing to play", () => {
    expect(tags(html, "input")[0]).toContain('aria-label="Compare Home in ShopOS and Sloosh"');
    expect(tags(html, "img").filter((i) => i.includes("home-"))).toHaveLength(2);
    for (const i of tags(html, "img")) expect(i).toContain('loading="lazy"');
    expect(html).toContain('alt="The ShopOS home: a greeting');
    expect(html).toContain('alt="The Sloosh home: a wall of example outputs');
    expect(html).not.toContain("<video");
    expect(html).not.toContain("<button");
  });
  it("is a captioned figure with both sides labelled", () => {
    expect(html).toMatch(/^<figure/);
    expect(html).toContain("Before, the ShopOS home");
    expect(html).toContain(">ShopOS<");
    expect(html).toContain(">Sloosh<");
  });
});
