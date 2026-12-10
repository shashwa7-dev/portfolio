import { describe, expect, it } from "vitest";
import { LEDE, ROLE, STRIP_PHRASES, copyAnnouncement, heroIndex } from "./content";

describe("homepage copy", () => {
  it("holds the exact lines", () => {
    expect(LEDE).toBe("I build interfaces that scale to millions and still feel hand-made.");
    expect(ROLE).toBe("Design engineer, Bengaluru");
    expect(STRIP_PHRASES).toEqual([
      "Open to work",
      "Design engineering for AI and Web3 teams",
      "Bengaluru, working worldwide",
    ]);
  });

  it("builds the index from the counts", () => {
    expect(heroIndex({ orgs: 3, projects: 6, posts: 3 })).toEqual([
      { label: "Work", href: "/#experience", count: "03" },
      { label: "Projects", href: "/#projects", count: "06" },
      { label: "Writing", href: "/blogs", count: "03" },
      { label: "Coffee", href: "/coffee", count: "↗" },
    ]);
  });

  it("announces the copy result", () => {
    expect(copyAnnouncement(true, "a@b.c")).toBe("Email address copied");
    expect(copyAnnouncement(false, "a@b.c")).toBe("Couldn't copy. The address is a@b.c");
  });

  it("has no em-dashes", () => {
    for (const s of [LEDE, ROLE, ...STRIP_PHRASES]) expect(s).not.toMatch(/—/);
  });
});
