import { describe, it, expect } from "vitest";
import { splitMentions, engagementLabel, orgLinks } from "./orgIntro";
import { diaries } from "./diaryData";
import { getOrganization } from "./workData";

const join = (segs: ReturnType<typeof splitMentions>) =>
  segs.map((s) => (typeof s === "string" ? s : s.phrase)).join("");

describe("splitMentions", () => {
  it("returns the text alone with no mentions", () => {
    expect(splitMentions("Hello.", [])).toEqual(["Hello."]);
  });

  it("links phrases in text order whatever order they are given in", () => {
    const segs = splitMentions("A and B and C.", [
      { id: "c", phrase: "C" },
      { id: "a", phrase: "A" },
    ]);
    expect(segs).toEqual([{ id: "a", phrase: "A" }, " and B and ", { id: "c", phrase: "C" }, "."]);
  });

  it("skips a phrase that is not in the text and keeps the text whole", () => {
    const text = "Sloosh for creators.";
    const segs = splitMentions(text, [
      { id: "x", phrase: "Nope" },
      { id: "s", phrase: "Sloosh" },
    ]);
    expect(join(segs)).toBe(text);
    expect(segs.filter((s) => typeof s !== "string")).toEqual([{ id: "s", phrase: "Sloosh" }]);
  });
});

describe("engagementLabel", () => {
  it.each([
    ["full-time", "onsite", "Full-time, onsite"],
    ["contract", "remote", "Contract, remote"],
    ["internship", undefined, "Internship"],
    [undefined, "remote", "Remote"],
    [undefined, undefined, null],
  ] as const)("%s + %s", (employment, mode, out) => {
    expect(engagementLabel(employment, mode)).toBe(out);
  });
});

describe("org intros name their products", () => {
  for (const diary of diaries.filter((d) => d.featured.length > 1)) {
    it(`${diary.org}: every entry's mention appears exactly once`, () => {
      const description = getOrganization(diary.org)?.description ?? "";
      for (const entry of diary.featured) {
        expect(entry.mention, `${entry.id} has no mention`).toBeTruthy();
        const first = description.indexOf(entry.mention!);
        expect(first, `${entry.id}: "${entry.mention}" not in description`).toBeGreaterThan(-1);
        expect(description.lastIndexOf(entry.mention!)).toBe(first);
      }
      const segs = splitMentions(
        description,
        diary.featured.map((e) => ({ id: e.id, phrase: e.mention! }))
      );
      expect(join(segs)).toBe(description);
      expect(segs.filter((s) => typeof s !== "string")).toHaveLength(diary.featured.length);
    });
  }
});

describe("orgLinks", () => {
  it("labels an X profile as X, never as Site", () => {
    expect(orgLinks({ link: "https://x.com/playAInetwork" })).toEqual([
      { href: "https://x.com/playAInetwork", label: "X" },
    ]);
  });
  it("labels any other lone link as Site", () => {
    expect(orgLinks({ link: "https://cope.studio" })).toEqual([{ href: "https://cope.studio", label: "Site" }]);
  });
  it("prefers the labelled links, in Site, App, X order", () => {
    expect(
      orgLinks({ link: "https://ignored.example", links: { twitter: "https://x.com/a", web: "https://a.com", app: "https://app.a.com" } })
    ).toEqual([
      { href: "https://a.com", label: "Site" },
      { href: "https://app.a.com", label: "App" },
      { href: "https://x.com/a", label: "X" },
    ]);
  });
});

describe("intro mentions start at the product's name", () => {
  it("every mention starts with its title's first word, so the mark sits beside the name", () => {
    for (const diary of diaries) {
      for (const entry of diary.featured) {
        if (!entry.mention) continue;
        expect(entry.mention.split(" ")[0], entry.id).toBe(entry.title.split(" ")[0]);
      }
    }
  });
});

describe("impact headlines", () => {
  it("every impact is a headline of 90 characters or fewer", () => {
    for (const diary of diaries) {
      for (const entry of diary.featured) {
        if (entry.impact) expect(entry.impact.length, entry.id).toBeLessThanOrEqual(90);
      }
    }
  });
});
