import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { organizations } from "@/lib/workData";
import { caseStudies, getCaseStudy, getOrgStory, nextCaseStudy, studiesFor } from "./index";
import { compares, homeCompare, slooshClip, spacelabClips } from "./media";
import { CASE_STUDY_SLUGS } from "./slugs";

const story = getOrgStory("shopos")!;
const everything = JSON.stringify([caseStudies, story]);

describe("the ShopOS case studies", () => {
  it("has the five stories in order, under the approved titles", () => {
    expect(caseStudies.map((s) => [s.productId, s.slug, s.title])).toEqual([
      ["sloosh", "sloosh", "Why we pulled Sloosh out of ShopOS"],
      ["spacelab", "spacelab", "Why we built Spacelab"],
      ["shopos", "shared-workspaces", "One subscription for many brands, on ShopOS Enterprise"],
      ["shopos", "gallery-tiles", "Getting the gallery's loading tiles the right shape"],
      ["shopos", "frontend-tests", "Frontend tests that run before anything reaches dev"],
    ]);
  });
  it("keeps the proxy's slug list equal to the stories", () => {
    expect(CASE_STUDY_SLUGS).toEqual({ shopos: caseStudies.map((s) => s.slug) });
  });
  it("never shadows a project or the markdown route", () => {
    for (const s of caseStudies) {
      const org = organizations.find((o) => o.slug === s.org)!;
      expect([...org.projects.map((p) => p.slug), "markdown"]).not.toContain(s.slug);
    }
  });
  it("opens every story on a heading and closes it on how he thinks about it", () => {
    for (const s of caseStudies) {
      expect(s.body[0].kind, s.slug).toBe("heading");
      const last = s.body.at(-1)!;
      expect(last.kind, s.slug).toBe("belief");
      expect(last.kind === "belief" && last.text, s.slug).toMatch(/^How I think about it: /);
    }
  });
  it("gives every story one short sentence for the org page", () => {
    for (const s of caseStudies) {
      expect(s.line, s.slug).toMatch(/^[A-Z].*\.$/);
      expect(s.line.length, s.slug).toBeLessThanOrEqual(80);
    }
  });
  it("links each story to the next, and the last back to the first", () => {
    expect(caseStudies.map((s) => nextCaseStudy(s).slug)).toEqual([
      "spacelab", "shared-workspaces", "gallery-tiles", "frontend-tests", "sloosh",
    ]);
  });
  it("finds a story by org and slug only", () => {
    expect(getCaseStudy("shopos", "sloosh")?.title).toBe("Why we pulled Sloosh out of ShopOS");
    expect(getCaseStudy("dehidden", "sloosh")).toBeUndefined();
    expect(getCaseStudy("shopos", "nope")).toBeUndefined();
    expect(getOrgStory("dehidden")).toBeUndefined();
  });
});

describe("the ShopOS org page", () => {
  it("keeps the anchors older links point at, in order", () => {
    expect(story.products.map((p) => p.id)).toEqual(["sloosh", "spacelab", "shopos"]);
  });
  it("gives every product its case studies", () => {
    expect(story.products.map((p) => studiesFor("shopos", p.id).length)).toEqual([1, 1, 3]);
  });
  it("links list items only to pages that exist", () => {
    const links = story.products.flatMap((p) => p.did.flatMap((d) => d.items.flatMap((i) => (i.link ? [i.link] : []))));
    expect(links.map((l) => l.href)).toEqual([
      "/blogs/building-a-nudge-service",
      "/work/shopos/frontend-tests",
      "/work/shopos/shared-workspaces",
      "/work/shopos/gallery-tiles",
      "/blogs/building-a-nudge-service",
    ]);
    expect(existsSync("app/blogs/posts/building-a-nudge-service.mdx")).toBe(true);
  });
});

describe("copy rules", () => {
  it("has no em-dash and no mockup leftovers", () => {
    for (const bad of ["\u2014", "confirm", "Illustration", "(rough)"]) expect(everything).not.toContain(bad);
  });
  it("names Higgsfield once and none of the customer brands", () => {
    expect(everything.match(/Higgsfield/g)).toHaveLength(1);
    expect(everything).not.toMatch(/Celio|Bear House|Holy Drip/);
  });
});

describe("media", () => {
  const videos = [
    ...Object.values(compares).flatMap((c) => [c.left.video, c.right.video]),
    ...spacelabClips.map((c) => c.video),
  ];
  it("has a committed still for each of the six videos", () => {
    expect(new Set(videos.map((v) => v.src)).size).toBe(6);
    for (const v of videos) {
      expect(v.src).toMatch(/^https:\/\/res\.cloudinary\.com\/nw0ikgyw\/video\/upload\/v\d+\/[a-z_]+\.mp4$/);
      expect(existsSync(`public${v.poster}`), v.poster).toBe(true);
    }
  });
  it("puts ShopOS on the left and Sloosh on the right, at one shape", () => {
    for (const c of Object.values(compares)) {
      expect([c.left.label, c.right.label]).toEqual(["ShopOS", "Sloosh"]);
      expect([c.left.video.width, c.left.video.height]).toEqual([c.right.video.width, c.right.video.height]);
    }
  });
  it("has the Sloosh clip and its still, shared with the homepage", () => {
    for (const path of [slooshClip.video.src, slooshClip.video.poster]) expect(existsSync(`public${path}`), path).toBe(true);
  });
  it("has both home screenshots, at one shape, so neither is cropped in the slider", () => {
    const { left, right } = homeCompare;
    expect([left.label, right.label]).toEqual(["ShopOS", "Sloosh"]);
    for (const { still } of [left, right]) expect(existsSync(`public${still.src}`), still.src).toBe(true);
    expect(left.still.width / left.still.height).toBeCloseTo(right.still.width / right.still.height, 2);
  });
});
