import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";

/** The type hierarchy (docs/superpowers/specs/2026-12-22-type-hierarchy-design.md). */
const ROLES = ["page", "section", "number", "lead", "item", "body", "small", "meta"];
const css = readFileSync("app/globals.css", "utf8");

/** Their own type on purpose: the game, the badge, dev pages, code labels in the chat. */
const KEPT = /vice-hunt|starter-pack|[\\/]dev[\\/]|\.test\./;
/** Headings that set their own type for a reason. */
const OWN = [
  "components/project/ProjectCard.tsx", // the card's name sizes, approved with its heights
  "components/chat/MarkdownMessage.tsx", // h4: a small mono label
  "components/case-study/StudyBody.tsx", // inside .prose, which sets it
];

const files = ["app", "components"].flatMap((dir) =>
  readdirSync(dir, { recursive: true, encoding: "utf8" })
    .filter((f) => f.endsWith(".tsx"))
    .map((f) => join(dir, f)),
);

it("defines the eight roles, with the serif on section titles only", () => {
  for (const role of ROLES) expect(css, role).toContain(`@utility type-${role} {`);
  expect(css.match(/font-serif/g)).toHaveLength(1);
  expect(css.match(/@utility type-section \{[^}]*\}/)?.[0]).toContain("font-serif");
});

it("gives every heading a role", () => {
  const loose = files
    .filter((f) => !KEPT.test(f) && !OWN.includes(f))
    .flatMap((f) =>
      [...readFileSync(f, "utf8").matchAll(/<h[1-4]\b[\s\S]*?>/g)]
        .map((m) => m[0])
        .filter((tag) => !/type-(page|section|item|small)|sr-only/.test(tag))
        .map((tag) => `${f}: ${tag.replace(/\s+/g, " ")}`),
    );
  expect(loose).toEqual([]);
});
