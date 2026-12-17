import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import StudyPage from "@/components/case-study/StudyPage";
import sitemap, { baseUrl } from "@/app/sitemap";
import { caseStudies, getCaseStudy, nextCaseStudy } from "./index";

const render = (slug: string, productName: string) => {
  const study = getCaseStudy("shopos", slug)!;
  return renderToStaticMarkup(createElement(StudyPage, { study, orgName: "ShopOS", productName, next: nextCaseStudy(study) }));
};

describe("a case study page", () => {
  const html = render("shared-workspaces", "ShopOS app");
  it("runs title, meta line, summary, story, next link", () => {
    const order = [
      "<h1", "ShopOS app", "Aug 2026", "Product and system design", "end to end", "Back to ShopOS",
      "Enterprise customers with several brands wanted to pay once.", 'class="prose work-story"', "Next case study",
    ].map((s) => html.indexOf(s));
    expect(order).not.toContain(-1);
    expect(order).toEqual([...order].sort((a, b) => a - b));
    expect(html).toContain('href="/work/shopos/gallery-tiles"');
  });
  it("renders headings with ids and strong terms", () => {
    expect(html).toMatch(/<h2 id="what-made-it-hard"[^>]*>What made it hard<\/h2>/);
    expect(html).toContain("<strong>payer</strong>");
    expect(html).not.toContain("**");
  });
  it("puts each media group in the body as a figure, so .prose spaces it", () => {
    const sloosh = render("sloosh", "Sloosh");
    expect(sloosh).toContain('alt="The ShopOS home: a greeting');
    expect(sloosh.match(/type="range"/g)).toHaveLength(3);
    expect(sloosh).toContain("same models · same workflows · same output quality");
  });
  it("leaves no gap in the meta line when a story has no date", () => {
    expect(render("gallery-tiles", "ShopOS app")).not.toContain("undefined");
  });
});

it("lists every case study in the sitemap", async () => {
  const urls = (await sitemap()).map((r) => r.url);
  for (const s of caseStudies) expect(urls).toContain(`${baseUrl}work/shopos/${s.slug}`);
});
