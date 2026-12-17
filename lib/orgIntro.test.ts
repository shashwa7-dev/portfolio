import { describe, it, expect } from "vitest";
import { engagementLabel, orgLinks } from "./orgIntro";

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
