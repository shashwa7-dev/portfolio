import { expect, it } from "vitest";
import { groupMilestones, type Entry } from "./timeline";

const entry: Entry = { title: "Demo", where: "Dehidden", kind: "work", logos: [] };

it("keeps a joint milestone on both icons and groups repeat partners", () => {
  const groups = groupMilestones([
    [{ ...entry, logos: ["Coinbase", "Polygon"] }],
    [],
    [{ ...entry, title: "Copilot", logos: ["Polygon"] }],
  ]);
  expect(groups.map(g => g.name)).toEqual(["coinbase", "polygon"]);
  expect(groups[1].items).toEqual([{ month: 0, title: "Demo" }, { month: 2, title: "Copilot" }]);
});

it("separates side projects and employment events from work without logos", () => {
  const groups = groupMilestones([[entry, { ...entry, kind: "side" },
    { ...entry, title: "ShopOS", logos: ["ShopOS"], start: true }]]);
  expect(groups.map(g => g.name)).toEqual(["dehidden", "side", "shopos"]);
  expect(groups[2].items[0].title).toBe("Joined ShopOS");
});
