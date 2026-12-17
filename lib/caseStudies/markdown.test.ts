import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { proxy } from "@/proxy";
import { getOrganization } from "@/lib/workData";
import { getCaseStudy, getOrgStory } from "./index";
import { orgStoryMarkdown, studyMarkdown } from "./markdown";

describe("studyMarkdown", () => {
  const md = studyMarkdown(getCaseStudy("shopos", "sloosh")!, "ShopOS");
  it("has frontmatter, summary, headings, media and the next story", () => {
    expect(md).toMatch(/^---\ntitle: "Why we pulled Sloosh out of ShopOS"\n/);
    expect(md).toContain("\nNew users were leaving ShopOS right after landing");
    expect(md).toContain("\n## What we saw\n");
    expect(md).toContain("![The ShopOS home: a greeting");
    expect(md).toContain("](https://www.shashwa7.in/work/shopos/home-shopos.jpg)");
    expect(md).toContain("- [Spaces in Sloosh](https://res.cloudinary.com/nw0ikgyw/video/upload/v1797500528/sloosh_spaces.mp4)");
    expect(md).toContain("**One engine, two doors**\n\n1. Recreate: see something you like");
    expect(md).toContain("Same models, same workflows, same output quality.");
    expect(md).toContain("\n> How I think about it: give people");
    expect(md).toContain("[Why we built Spacelab](https://www.shashwa7.in/work/shopos/spacelab)");
  });
});

describe("orgStoryMarkdown", () => {
  const md = orgStoryMarkdown(getOrganization("shopos")!, getOrgStory("shopos")!);
  it("has the role, the products, and each story with its link", () => {
    expect(md).toMatch(/^# ShopOS\n/);
    expect(md).toContain("**Role:** Frontend Engineer");
    expect(md).toContain("](https://www.shashwa7.in/projects/sloosh-preview.mp4)");
    expect(md).toContain("\n### Frontend and design\n");
    expect(md).not.toContain("in short");
    expect(md).toContain("\n## Spacelab\n");
    expect(md).toContain("https://www.shashwa7.in/work/shopos/frontend-tests");
    expect(md).toContain("- **Nudges.** ");
    expect(md).toContain("(https://www.shashwa7.in/blogs/building-a-nudge-service)");
  });
});

describe("the proxy", () => {
  const rewrite = (path: string, accept = "text/markdown") =>
    proxy(new NextRequest(`https://x.test${path}`, { headers: { accept } })).headers.get("x-middleware-rewrite");
  it("serves a case study as markdown when asked", () => {
    expect(rewrite("/work/shopos/sloosh")).toBe("https://x.test/work/shopos/sloosh/markdown");
    expect(rewrite("/work/shopos")).toBe("https://x.test/work/shopos/markdown");
  });
  it("leaves pages with no markdown version alone", () => {
    for (const p of ["/work/dehidden/playai-hub", "/work/shopos/markdown", "/work/shopos/nope", "/work/constructor/x"]) expect(rewrite(p), p).toBeNull();
  });
  it("leaves browsers alone", () => {
    expect(rewrite("/work/shopos/sloosh", "text/html")).toBeNull();
  });
});
