import { describe, it, expect } from "vitest";
import { organizations, type TOrganization } from "@/lib/workData";
import { sideProjects, type TSideProject } from "@/lib/projectsData";
import { buildTimeline, SPAN_ROW, WORK_ROW } from "./timeline";

const NOW = new Date("2026-12-10T05:12:00Z");
const base = {
  now: NOW,
  timeZone: "Asia/Kolkata",
  reachSlug: "coinbase-polygon-nft",
};
const real = () => buildTimeline({ organizations, sideProjects, ...base });

const org = (over: Partial<TOrganization>): TOrganization =>
  ({ id: "o", slug: "o", name: "Acme", period: { start: "01.2024" }, projects: [], ...over }) as TOrganization;
const side = (title: string, date: string): TSideProject =>
  ({ id: title, slug: title, title, date }) as TSideProject;

describe("buildTimeline on the real data", () => {
  const t = real();
  it("sizes the range", () => {
    expect([t.startYear, t.endYear, t.months, t.nowCol]).toEqual([2022, 2026, 60, 59]);
  });
  it("places work ships", () => {
    const work = t.dots.filter((d) => d.kind === "work");
    expect(work).toHaveLength(9);
    expect(work.every((d) => d.row === WORK_ROW)).toBe(true);
    expect(work.find((d) => d.col === 5)).toMatchObject({
      title: "Coinbase × Polygon NFT",
      detail: "Jun 2022 · Dehidden",
      spot: ["ship", "reach"],
    });
    expect(work.find((d) => d.col === 48)).toMatchObject({ detail: "Jan 2026 · Dehidden" });
  });
  it("places side ships on two rows and skips year-only", () => {
    const oct = t.dots.filter((d) => d.kind === "side" && d.col === 57);
    expect(oct.map((d) => d.row).sort()).toEqual([3, 4]);
    expect(t.dots.some((d) => d.title === "Mehfil")).toBe(false);
  });
  it("builds the span", () => {
    const span = t.dots.filter((d) => d.kind === "span");
    expect(span.find((d) => d.col === 0)?.title).toBe("Dehidden and Cope.Studio");
    expect(span.find((d) => d.col === 47)?.title).toBe("Dehidden");
    expect(span.find((d) => d.col === 50)?.spot).toEqual(["years", "ship"]);
    expect(span.some((d) => d.col === 58)).toBe(false);
    expect(t.dots.find((d) => d.kind === "now")).toMatchObject({ col: 59, row: SPAN_ROW });
  });
  it("counts ships", () => {
    expect(t.datedWorkShips).toBe(9);
    expect(t.undatedShips).toEqual([{ org: "ShopOS", count: 3, year: 2026 }]);
    expect(t.ships[0].title).toBe("Coinbase × Polygon NFT");
  });
});

describe("buildTimeline, synthetic", () => {
  it("spans a current org to now and the now dot replaces its last month", () => {
    const t = buildTimeline({ organizations: [org({})], sideProjects: [], ...base });
    const span = t.dots.filter((d) => d.kind === "span");
    expect(Math.max(...span.map((d) => d.col))).toBe(t.nowCol - 1);
    expect(t.dots.find((d) => d.kind === "now")?.detail.endsWith(" · Acme")).toBe(true);
  });
  it("drops a ship dated after now", () => {
    const t = buildTimeline({
      organizations: [org({})],
      sideProjects: [side("Future", "Jan 2027")],
      ...base,
    });
    expect(t.dots.some((d) => d.title === "Future")).toBe(false);
    expect(t.months).toBe(36);
  });
  it("merges a third ship in one month into the second row's dot", () => {
    const t = buildTimeline({
      organizations: [org({})],
      sideProjects: [side("A", "Mar 2024"), side("B", "Mar 2024"), side("C", "Mar 2024")],
      ...base,
    });
    const dots = t.dots.filter((d) => d.kind === "side");
    expect(dots.map((d) => d.row).sort()).toEqual([3, 4]);
    expect(dots.find((d) => d.row === 3)?.title).toBe("B and C");
  });
  it("grows to 72 months on 1 Jan 2027 in IST", () => {
    const t = buildTimeline({
      organizations,
      sideProjects,
      ...base,
      now: new Date("2026-12-31T20:00:00Z"),
    });
    expect([t.months, t.nowCol]).toEqual([72, 60]);
  });
});
