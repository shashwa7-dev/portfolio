import { describe, expect, it } from "vitest";
import { LICENSE_URL, footerExtras, footerSite, socialLinks } from "./siteLinks";

describe("social links", () => {
  it("carry a display label and a handle that their href names", () => {
    expect(socialLinks.map((s) => s.label)).toEqual(["GitHub", "LinkedIn", "X"]);
    for (const s of socialLinks) expect(s.href).toContain(s.handle.replace(/^@/, ""));
  });

  it("keeps the icon key as Twitter", () => {
    expect(socialLinks.map((s) => s.name)).toEqual(["GitHub", "LinkedIn", "Twitter"]);
  });
});

describe("footer lists", () => {
  it("lists the site and the extras", () => {
    expect(footerSite.map((l) => [l.label, l.href])).toEqual([
      ["Work", "/#experience"],
      ["Projects", "/#projects"],
      ["Writing", "/blogs"],
      ["Shelf", "/shelf"],
      ["CV", "/cv"],
      ["Creative", "/creative"],
      ["Coffee", "/coffee"],
    ]);
    expect(footerExtras.map((l) => [l.label, l.href])).toEqual([
      ["Souvenir card", "/card"],
      ["Play Vice Hunt", "/vice-hunt"],
      ["For agents", "/.well-known/llms.txt"],
    ]);
    expect(footerExtras[2].value).toBe("llms.txt");
    expect(LICENSE_URL).toBe("https://github.com/shashwa7-dev/portfolio/blob/master/LICENSE");
  });
});
