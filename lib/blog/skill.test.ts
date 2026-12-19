import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { BARS_LIMITS } from "./figures/bars";
import { FLOW_LIMITS } from "./figures/flow";
import { GRID_LIMITS } from "./figures/grid";
import { SEQ_LIMITS } from "./figures/sequence";

/** The blog-kit skill stays in step with the kit: every registered piece named, every limit as the build enforces it. */
const root = resolve(__dirname, "../..");
const skill = readFileSync(resolve(root, ".claude/skills/blog-kit/SKILL.md"), "utf8");
const mdx = readFileSync(resolve(root, "components/common/mdx.tsx"), "utf8");

/** Every name imported into the MDX registry from components/blog/figures or components/blog/media. */
function kitComponents(src: string): string[] {
  const names: string[] = [];
  const line = /^import\s+(\w+)(?:\s*,\s*\{([^}]*)\})?\s+from\s+"@\/components\/blog\/(?:figures|media)\/[^"]+";/gm;
  for (const m of src.matchAll(line)) {
    names.push(m[1]);
    if (m[2]) names.push(...m[2].split(",").map((n) => n.trim()).filter(Boolean));
  }
  return names;
}

describe("the blog-kit skill", () => {
  it("is the blog-kit skill", () => {
    const front = skill.match(/^---\n([\s\S]*?)\n---/)?.[1] ?? "";
    expect(front).toMatch(/^name: blog-kit$/m);
    expect(front).toMatch(/^description: Use when /m);
  });

  it("names every kit component registered for MDX", () => {
    const names = kitComponents(mdx);
    expect([...names].sort()).toEqual(
      ["Figure", "Flow", "Lane", "Step", "Sequence", "Message", "Work", "Grid", "Bars", "Bar", "NudgePlayground", "Still", "Loop", "Demo"].sort()
    );
    for (const name of names) expect(skill, name).toContain(`\`<${name}`);
  });

  it("states the limits the build enforces", () => {
    const rows = [
      `| Flow main steps | ${FLOW_LIMITS.minMainNoFork} to ${FLOW_LIMITS.maxMain} (with a fork, at least 1 before it) |`,
      `| Flow lanes in the one fork | ${FLOW_LIMITS.minLanes} to ${FLOW_LIMITS.maxLanes}, ${FLOW_LIMITS.minLaneSteps} to ${FLOW_LIMITS.maxLaneSteps} steps each |`,
      `| Flow copies | ${FLOW_LIMITS.minCopies} to ${FLOW_LIMITS.maxCopies} |`,
      `| Longest word in a Flow | ${FLOW_LIMITS.maxWord} characters |`,
      `| Sequence actors | ${SEQ_LIMITS.minActors} to ${SEQ_LIMITS.maxActors}, names up to ${SEQ_LIMITS.maxActorName} characters |`,
      `| Sequence messages and Work steps | up to ${SEQ_LIMITS.maxItems} |`,
      `| Grid squares | 1 to ${GRID_LIMITS.maxTotal} |`,
      `| Bars | ${BARS_LIMITS.min} to ${BARS_LIMITS.max}, unit up to ${BARS_LIMITS.maxUnit} characters |`,
    ];
    for (const row of rows) expect(skill).toContain(row);
  });

  it("has no em-dashes", () => {
    expect(skill).not.toContain("\u2014");
  });
});
