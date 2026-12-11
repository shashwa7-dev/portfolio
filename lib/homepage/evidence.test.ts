import { describe, it, expect } from "vitest";
import { organizations } from "@/lib/workData";
import { sideProjects } from "@/lib/projectsData";
import { heroStats } from "@/lib/stats";
import { EVIDENCE_MAX_CHARS } from "./grid";
import { buildTimeline } from "./timeline";
import { statEvidence } from "./evidence";

/** The project the 1M+ stat points at, found as Hero.tsx finds it. */
const reachSlug = heroStats.flatMap((s) => (s.evidence.kind === "project" ? [s.evidence.slug] : []))[0];
const timelineAt = (now: Date) =>
  buildTimeline({ organizations, sideProjects, now, timeZone: "Asia/Kolkata", reachSlug });

const t = timelineAt(new Date("2026-12-10T05:12:00Z"));

describe("statEvidence", () => {
  it("backs each hero stat from the data", () => {
    expect(heroStats.map((s) => s.n)).toEqual(["1M+", "12+", "5+"]);
    expect(statEvidence(heroStats[0], t, organizations)).toBe("Coinbase × Polygon NFT, Jun 2022");
    expect(statEvidence(heroStats[1], t, organizations)).toBe("9 dated here, 3 at ShopOS in 2026");
    expect(statEvidence(heroStats[2], t, organizations)).toBe("Jan 2022 to now");
  });
  it("keeps 12+ backed by data", () => {
    const total = t.datedWorkShips + t.undatedShips.reduce((s, u) => s + u.count, 0);
    expect(total).toBeGreaterThanOrEqual(parseInt(heroStats[1].n));
  });
  it("keeps every evidence line to two lines of a 1024px stat cell", () => {
    const today = timelineAt(new Date("2026-12-11"));
    for (const stat of heroStats) {
      expect(statEvidence(stat, today, organizations).length).toBeLessThanOrEqual(EVIDENCE_MAX_CHARS);
    }
  });
  it("throws on a missing project", () => {
    expect(() =>
      statEvidence(
        { ...heroStats[0], evidence: { kind: "project", org: "dehidden", slug: "nope" } },
        t,
        organizations,
      ),
    ).toThrow();
  });
});
