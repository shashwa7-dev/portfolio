import { describe, it, expect } from "vitest";
import { splitMentions, engagementLabel } from "./orgIntro";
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
