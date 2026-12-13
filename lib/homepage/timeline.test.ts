import { expect, it } from "vitest";
import { organizations } from "../workData";
import { sideProjects } from "../projectsData";
import { buildTimeline, scrollState } from "./timeline";
const at = (date: string) =>
  buildTimeline({
    organizations,
    sideProjects,
    now: new Date(date),
    timeZone: "Asia/Kolkata",
  });
const t = at("2026-12-13");
it("preserves month order and independent milestones", () => {
  const names = t.years.at(-1)!.months.map((m) => m.map((e) => e.title));
  expect(names[0]).toEqual(["ShopOS", "PlayAI Hub", "PaperNoise"]);
  expect(names[8]).toEqual(["Sloosh", "Ganapati"]);
  expect(names[9]).toEqual(["Swoopy", "Santul"]);
  expect(t.years[0].months[5][0].logos).toEqual(["Coinbase", "Polygon"]);
  expect(t.years[1].months[5][0].logos).toEqual(["Polygon"]);
  expect(t.undatedSide).toContain("Mehfil");
  expect(t.undatedShips[0].names).toEqual(["Spacelab", "the ShopOS app"]);
  expect(t.datedWorkShips).toBe(10);
});
it("rolls over in local time and excludes future milestones", () => {
  expect(at("2026-08-31T18:29Z").years.at(-1)!.months[8]).toEqual([]);
  const next = at("2026-12-31T18:30Z").years.at(-1)!;
  expect(next.year).toBe(2027);
  expect(next.months).toHaveLength(12);
  expect(next.months.flat()).toEqual([]);
});
it("disables controls at list boundaries", () => {
  expect(scrollState(0, 100, 100)).toEqual({
    first: true,
    last: true,
    overflow: false,
  });
  expect(scrollState(0, 100, 300)).toEqual({
    first: true,
    last: false,
    overflow: true,
  });
  expect(scrollState(199.6, 100, 300)).toEqual({
    first: false,
    last: true,
    overflow: true,
  });
});
