import { describe, expect, it } from "vitest";
import { languageLabel, parseCodeMeta, remarkCodeMeta } from "./codeMeta";

describe("parseCodeMeta", () => {
  it("parses a quoted title and href", () => {
    expect(parseCodeMeta('title="lib/a b=c.ts" href="https://x.dev/a#L1-L4"')).toEqual({
      title: "lib/a b=c.ts",
      href: "https://x.dev/a#L1-L4",
    });
  });

  it("keeps the other quote style inside a quoted value", () => {
    expect(parseCodeMeta(`title='say "hi".ts'`)).toEqual({ title: 'say "hi".ts' });
  });

  it("parses bare values", () => {
    expect(parseCodeMeta("title=dismiss.ts")).toEqual({ title: "dismiss.ts" });
  });

  it("empty meta", () => {
    expect(parseCodeMeta(undefined)).toEqual({});
    expect(parseCodeMeta(null)).toEqual({});
    expect(parseCodeMeta("")).toEqual({});
  });
});

describe("languageLabel", () => {
  it("labels languages", () => {
    expect(languageLabel("language-tsx")).toBe("TypeScript");
    expect(languageLabel("language-ts")).toBe("TypeScript");
    expect(languageLabel("language-js")).toBe("JavaScript");
    expect(languageLabel("language-sh")).toBe("Bash");
    expect(languageLabel("language-json")).toBe("JSON");
    expect(languageLabel("language-py")).toBe("Python");
    expect(languageLabel("language-output")).toBe("Output");
    expect(languageLabel("language-text")).toBe("Text");
    expect(languageLabel("language-cobol")).toBe("Text");
    expect(languageLabel(undefined)).toBe("Text");
  });
});

describe("remarkCodeMeta", () => {
  it("plugin copies meta", () => {
    type Code = { type: "code"; lang: string; meta: string | null; value: string; data?: Record<string, unknown> };
    const withMeta: Code = { type: "code", lang: "ts", meta: 'title="a.ts"', value: "x" };
    const without: Code = { type: "code", lang: "ts", meta: null, value: "y" };
    const tree = {
      type: "root",
      children: [withMeta, { type: "blockquote", children: [without] }],
    };
    remarkCodeMeta()(tree);
    expect((withMeta.data as { hProperties: Record<string, string> }).hProperties["data-meta"]).toBe('title="a.ts"');
    expect(without.data).toBeUndefined();
  });
});
