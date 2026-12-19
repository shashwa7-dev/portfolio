import { readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

/** Every post is on the blog kit: no bare images, no text diagrams, every still captioned in its own words. */
const dir = resolve(__dirname, "../../app/blogs/posts");
const posts = readdirSync(dir).filter((f) => f.endsWith(".mdx"));

const attr = (tag: string, name: string) => tag.match(new RegExp(`\\b${name}="([^"]*)"`))?.[1];

describe.each(posts)("%s", (post) => {
  const src = readFileSync(resolve(dir, post), "utf8");
  it("draws no bare <Image>: a picture is a <Still>", () => {
    expect(src).not.toMatch(/<Image\b/);
  });
  it("has no text diagram: a diagram is a figure", () => {
    expect(src).not.toMatch(/^```text\b/m);
  });
  it("captions every still in words other than its alt", () => {
    for (const tag of src.match(/<Still\b[^>]*\/>/g) ?? []) {
      const alt = attr(tag, "alt");
      const caption = attr(tag, "caption");
      expect(alt?.trim(), tag).toBeTruthy();
      expect(caption?.trim(), tag).toBeTruthy();
      expect(caption, tag).not.toBe(alt);
    }
  });
});

it("finds the posts", () => {
  expect(posts.length).toBeGreaterThan(0);
});
