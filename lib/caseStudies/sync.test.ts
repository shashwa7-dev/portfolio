import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { getOrganization } from "@/lib/workData";
import { caseStudies } from "./index";

const read = (f: string) => readFileSync(f, "utf8").replace(/\s+/g, " ");
const org = getOrganization("shopos")!;
const memory = read("data/agent-memory.md");
const cv = read("data/cv.md");
const llms = read("public/.well-known/llms.txt");

describe("ShopOS reads the same everywhere", () => {
  it("claims the frontend and product work, not whole products", () => {
    expect(org.role).toBe("Frontend Engineer");
    expect(org.description).toBe(
      "Frontend engineer at ShopOS, where he built the UI for Sloosh, Spacelab and the ShopOS app, wired it to the backend, and took on the product work behind it."
    );
    expect(memory).not.toContain("built ShopOS's AI products end to end");
    expect(llms).not.toContain("built its AI products end to end");
    expect(cv).not.toContain("built the brand workspace end to end");
    expect(cv).not.toContain("three AI products, built end to end");
  });
  it("keeps the claims that are true", () => {
    expect(cv).toContain("designed and built in-app nudges end to end");
    for (const text of [cv, memory]) expect(text).toMatch(/Celio, Bear House and Holy Drip/);
  });
  it("keeps the brands out of the highlights", () => {
    expect(org.highlights).toHaveLength(3);
    expect(org.highlights.join(" ")).not.toMatch(/Celio|Bear House|Holy Drip|\u2014/);
  });
  it("tells Truffy about every case study, with credit", () => {
    for (const s of caseStudies) expect(memory, s.slug).toContain(`/work/shopos/${s.slug}`);
    for (const fact of ["payer", "Trigger.dev", "Playwright", "team call"]) expect(memory, fact).toContain(fact);
  });
  it("points agents at the case study route", () => {
    expect(llms).toContain("/work/shopos/<slug>");
  });
});
