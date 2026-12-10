import { describe, it, expect } from "vitest";
import { organizations } from "@/lib/workData";
import { sideProjects } from "@/lib/projectsData";
import { heroStats } from "@/lib/stats";
import { buildTimeline } from "./timeline";
import { statEvidence } from "./evidence";

const t = buildTimeline({
  organizations,
  sideProjects,
  now: new Date("2026-12-10T05:12:00Z"),
  timeZone: "Asia/Kolkata",
  reachSlug: "coinbase-polygon-nft",
});

describe("statEvidence", () => {
  it("backs each hero stat from the data", () => {
    expect(heroStats.map((s) => s.n)).toEqual(["1M+", "12+", "5+ yrs"]);
    expect(statEvidence(heroStats[0], t, organizations)).toBe("Coinbase × Polygon NFT, Jun 2022");
    expect(statEvidence(heroStats[1], t, organizations)).toBe("9 dated here, 3 at ShopOS in 2026");
    expect(statEvidence(heroStats[2], t, organizations)).toBe("Jan 2022 to now");
  });
  it("keeps 12+ backed by data", () => {
    const total = t.datedWorkShips + t.undatedShips.reduce((s, u) => s + u.count, 0);
    expect(total).toBeGreaterThanOrEqual(parseInt(heroStats[1].n));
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
