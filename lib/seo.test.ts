import { describe, expect, it } from "vitest";
import { ogUrl } from "./seo";

const params = (p: Parameters<typeof ogUrl>[0]) => new URL(ogUrl(p)).searchParams;

describe("ogUrl", () => {
  it("post cards get their own version", () => {
    expect(params({ title: "t", type: "post" }).get("v")).toBe("10");
  });

  it("other cards keep their own versions", () => {
    expect(params({ title: "t", type: "project" }).get("v")).toBe("9");
    expect(params({ title: "t" }).get("v")).toBe("9");
    expect(params({ title: "t", type: "home" }).get("v")).toBe("10");
  });

  it("glyph travels as a param", () => {
    expect(params({ title: "t", type: "post", glyph: "truffy-agent" }).get("glyph")).toBe("truffy-agent");
    expect(params({ title: "t", type: "post" }).has("glyph")).toBe(false);
  });
});
