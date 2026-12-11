import { describe, it, expect } from "vitest";
import { stats, heroStats } from "./stats";

describe("heroStats", () => {
  it("lists the three highlights in order", () => {
    expect(heroStats.map((s) => s.n)).toEqual(["1M+", "12+", "5+"]);
  });
  it("labels each stat with one word", () => {
    expect(heroStats.map((s) => s.c)).toEqual(["users", "shipped", "years"]);
    for (const s of heroStats) expect(s.c).toMatch(/^\S+$/);
  });
  it("gives every item a caption and no em-dashes", () => {
    for (const s of heroStats) {
      expect(s.c.length).toBeGreaterThan(0);
      expect(s.c).not.toContain("—");
    }
  });
  it("gives every hero stat evidence", () => {
    for (const s of heroStats) expect(s.evidence).toBeDefined();
  });
  it("keeps the OG card's first three stats stable", () => {
    expect(stats.slice(0, 3).map((s) => s.n)).toEqual(["1M+", "12+", "30+"]);
  });
  it("describes the years as building web apps", () => {
    expect(stats.find((s) => s.n === "5+ yrs")?.c).toBe("building web apps");
  });
});
