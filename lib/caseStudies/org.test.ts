import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import ProductBlock from "@/components/case-study/ProductBlock";
import { getDiary } from "@/lib/diaryData";
import { getOrgStory, studiesFor } from "./index";

const render = (id: string) => {
  const product = getOrgStory("shopos")!.products.find((p) => p.id === id)!;
  return renderToStaticMarkup(createElement(ProductBlock, { product, studies: studiesFor("shopos", id) }));
};

describe("a product block", () => {
  it("runs name, blurb, demo, case study, then the two lists, open", () => {
    const html = render("sloosh");
    const order = [
      ">Sloosh</h2>", "The generative side of ShopOS, as a product of its own", "<video", ">Case study</h3>",
      'href="/work/shopos/sloosh"', "ShopOS is an OS, and its generative side was big enough to stand on its own.",
      ">Frontend and design</h3>", ">One codebase, two apps</h4>", "Anything Sloosh-only plugs in", ">Product</h3>",
    ].map((s) => html.indexOf(s));
    expect(order).not.toContain(-1);
    expect(order).toEqual([...order].sort((a, b) => a - b));
    expect(html).not.toContain("<details");
    expect(html).not.toContain("in short");
  });
  it("shows one Sloosh clip, and leaves the comparison to the case study", () => {
    const html = render("sloosh");
    expect(html.match(/<video/g)).toHaveLength(1);
    expect(html).toContain('src="/projects/sloosh-preview.mp4"');
    expect(html).not.toContain('type="range"');
  });
  it("shows Spacelab's two videos and no Live link", () => {
    const html = render("spacelab");
    expect(html.match(/<video/g)).toHaveLength(2);
    expect(html).not.toContain(">Live<");
    expect(html).not.toContain(">Product</h3>");
  });
  it("shows the ShopOS app's three case studies, each with its own drawing", () => {
    const html = render("shopos");
    expect(html).not.toContain("<video");
    expect(html).toContain(">Case studies</h3>");
    const drawings = html.match(/<svg viewBox="0 0 160 100".*?<\/svg>/g);
    expect(new Set(drawings).size).toBe(3);
  });
  it("names where each list link goes", () => {
    const html = render("shopos");
    expect(html).toContain('aria-label="Case study: Shared workspace"');
    expect(html).toContain('aria-label="How it works: Nudges"');
  });
});

it("keeps the written log only for an org with no projects or case studies to open", () => {
  expect(getDiary("shopos")).toBeUndefined();
  expect(getDiary("dehidden")).toBeUndefined();
  expect(getDiary("copestudio")?.featured).toHaveLength(1);
});
