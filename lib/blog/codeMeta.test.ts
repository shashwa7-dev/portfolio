import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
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

  it("labels the full names too", () => {
    expect(languageLabel("language-typescript")).toBe("TypeScript");
    expect(languageLabel("language-javascript")).toBe("JavaScript");
    expect(languageLabel("language-env")).toBe("Env");
  });

  it("labels every language a post's fences use", () => {
    const dir = join(process.cwd(), "app/blogs/posts");
    const langs = new Set<string>();
    for (const file of readdirSync(dir).filter((f) => f.endsWith(".mdx"))) {
      for (const [, lang] of readFileSync(join(dir, file), "utf8").matchAll(/^\s*```([\w-]+)/gm)) langs.add(lang);
    }
    expect(langs.size).toBeGreaterThan(0);
    for (const lang of langs) expect(languageLabel(`language-${lang}`), lang).not.toBe("Text");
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

  it("gives a fence with no language the text language, and leaves the rest", () => {
    const bare: { type: "code"; lang: string | null; meta: null; value: string } = { type: "code", lang: null, meta: null, value: "a in b" };
    const ts = { type: "code", lang: "ts", meta: null, value: "x" };
    const inline = { type: "inlineCode", value: "y" } as { type: string; value: string; lang?: string };
    remarkCodeMeta()({ type: "root", children: [bare, ts, { type: "paragraph", children: [inline] }] });
    expect(bare.lang).toBe("text");
    expect(ts.lang).toBe("ts");
    expect(inline.lang).toBeUndefined();
  });
});
