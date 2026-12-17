import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { GET as orgMarkdown } from "@/app/work/[org]/markdown/route";
import ProjectsPage from "@/app/projects/page";
import OrgPage from "@/app/work/[org]/page";
import StudyPage from "@/components/case-study/StudyPage";
import CaseStudy from "@/components/project/CaseStudy";
import ProjectCard from "@/components/project/ProjectCard";
import ProjectsSection from "@/components/home/ProjectsSection";
import { TooltipProvider } from "@/components/ui/tooltip";
import { caseStudies, nextCaseStudy } from "./caseStudies";
import { homeProjects } from "./home";
import { sideProjectToCard, workProjectToCard } from "./projectCards";
import { sideProjects } from "./projectsData";
import { getOrganization, organizations } from "./workData";

/** Every work page shares one set of type styles ("Work pages" in app/globals.css). */
const classOf = (html: string, tag: string) =>
  [...html.matchAll(new RegExp(`<${tag}\\b[^>]*class="([^"]*)"`, "g"))].map((m) => m[1].split(" "));

describe.each(organizations.map((o) => [o.slug] as const))("/work/%s", (slug) => {
  it("uses the shared title, name and label, with no ruled or bold heading", async () => {
    const html = renderToStaticMarkup(
      createElement(TooltipProvider, null, await OrgPage({ params: Promise.resolve({ org: slug }) })),
    );
    expect(classOf(html, "h1")).toHaveLength(1);
    expect(classOf(html, "h1")[0]).toContain("work-title");
    const h2 = classOf(html, "h2");
    expect(h2.length).toBeGreaterThan(0);
    for (const c of h2) expect(c.includes("work-name") || c.includes("work-label"), c.join(" ")).toBe(true);
    for (const c of classOf(html, "h3")) expect(c.includes("work-label") || c.includes("work-item"), c.join(" ")).toBe(true);
    expect(html).not.toContain("article-heading");
    expect(html).not.toMatch(/<(h[1-4]|dt)\b[^>]*font-semibold/);
  });
});

it("gives a project page the same title and labels", () => {
  const html = renderToStaticMarkup(
    createElement(CaseStudy, {
      title: "PlayAI Hub",
      links: [],
      media: { thumbnail: "/images/shopos.jpeg" },
      sections: [{ heading: "Overview", body: "One line." }],
      results: [{ value: "3x", caption: "faster" }],
      stack: [],
    }),
  );
  expect(classOf(html, "h1")[0]).toContain("work-title");
  expect(classOf(html, "h2")).toHaveLength(2);
  for (const c of classOf(html, "h2")) expect(c).toContain("work-label");
});

it("gives a case study the same title, and light headings in its story", () => {
  const study = caseStudies[0];
  const html = renderToStaticMarkup(
    createElement(StudyPage, { study, orgName: "ShopOS", productName: "Sloosh", next: nextCaseStudy(study) }),
  );
  expect(classOf(html, "h1")[0]).toContain("work-title");
  expect(html).toContain('class="prose work-story"');
});

describe("an org with projects", () => {
  const { projects } = getOrganization("dehidden")!;
  it("shows every project once, in a grid, and nothing after it", async () => {
    const html = renderToStaticMarkup(
      createElement(TooltipProvider, null, await OrgPage({ params: Promise.resolve({ org: "dehidden" }) })),
    );
    for (const p of projects) {
      expect(html.match(new RegExp(`href="/work/dehidden/${p.slug}"`, "g")), p.slug).toHaveLength(1);
    }
    // The homepage's card: one component, so the two pages can't drift apart.
    const card = renderToStaticMarkup(
      createElement(ProjectCard, {
        ...workProjectToCard("dehidden", projects[0]),
        wide: true,
        sizes: "(max-width: 639px) 46vw, 204px",
      }),
    );
    expect(html).toContain(card);
    expect(classOf(html, "h2")).toHaveLength(1);
    expect(html).not.toContain("Show all");
    expect(html).not.toContain("Impact");
    expect(html).not.toContain('href="#');
  });
  it("lists the same projects, with their highlights, in markdown", async () => {
    const md = await (await orgMarkdown(new Request("http://x"), { params: Promise.resolve({ org: "dehidden" }) })).text();
    for (const p of projects) {
      expect(md).toContain(`### [${p.title}](https://www.shashwa7.in/work/dehidden/${p.slug})`);
      for (const h of p.highlights ?? []) expect(md).toContain(`- ${h}`);
    }
    expect(md).not.toContain("## What I built");
  });
});

it("draws the homepage's project gallery with that same card", () => {
  const html = renderToStaticMarkup(ProjectsSection({ layout: "gallery" }));
  for (const p of homeProjects(sideProjects)) {
    expect(html).toContain(renderToStaticMarkup(createElement(ProjectCard, sideProjectToCard(p))));
  }
});

it("shows /projects as a grid of that same card", () => {
  const html = renderToStaticMarkup(createElement(ProjectsPage));
  for (const p of sideProjects) {
    const card = { ...sideProjectToCard(p), sizes: "(max-width: 639px) 46vw, 204px" };
    expect(html).toContain(renderToStaticMarkup(createElement(ProjectCard, card)));
  }
  expect(classOf(html, "h1")[0]).toContain("work-title");
});
