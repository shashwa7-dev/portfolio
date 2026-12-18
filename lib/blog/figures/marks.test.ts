import { describe, expect, it } from "vitest";
import { arrow, textWidth, wrap, type Layout } from "./marks";
import { layoutProblems } from "./check";

describe("wrap", () => {
  it("breaks between words", () => {
    expect(wrap("drop the dead ones", 9 * 0.6 * 13, 13)).toEqual(["drop the", "dead ones"]);
  });
  it("hard-breaks a token longer than a line", () => {
    const lines = wrap("/nudges/:id/dismiss", 8 * 0.6 * 12, 12);
    expect(lines.every((l) => l.length <= 8)).toBe(true);
    expect(lines.join("")).toBe("/nudges/:id/dismiss");
  });
  it("finishes the line before a long token", () => {
    expect(wrap("go /nudges/:id", 6 * 0.6 * 12, 12)).toEqual(["go", "/nudge", "s/:id"]);
  });
  it("returns nothing for nothing", () => {
    expect(wrap("", 100, 12)).toEqual([]);
    expect(wrap("   ", 100, 12)).toEqual([]);
  });
  it("measures Plex Mono at 0.6em", () => {
    expect(textWidth("abcd", 10)).toBe(24);
  });
});

describe("arrow", () => {
  it("is a line and a head at the far end", () => {
    const [line, head] = arrow(0, 0, 100, 0, "ink", 0);
    expect(line).toMatchObject({ type: "line", x2: 100, dashed: false });
    expect(head).toMatchObject({ type: "head", x: 100, y: 0, angle: 0 });
  });
  it("points down a column", () => {
    expect(arrow(10, 0, 10, 50, "ink", 0)[1]).toMatchObject({ angle: 90 });
  });
});

describe("layoutProblems", () => {
  const base = (marks: Layout["marks"]): Layout => ({ width: 268, height: 100, marks });
  it("passes a clean layout", () => {
    expect(
      layoutProblems(
        base([
          { type: "line", x1: 0, y1: 10, x2: 100, y2: 10, tone: "ink", order: 0 },
          { type: "text", x: 0, y: 40, text: "hello", size: 12, tone: "ink", anchor: "start", order: 1 },
        ]),
        "narrow"
      )
    ).toEqual([]);
  });
  it("flags small text, overflow and bad numbers", () => {
    const problems = layoutProblems(
      base([
        { type: "text", x: 0, y: 40, text: "tiny", size: 10, tone: "ink", anchor: "start", order: 0 },
        { type: "text", x: 200, y: 60, text: "this runs off the edge", size: 12, tone: "ink", anchor: "start", order: 0 },
        { type: "line", x1: 0, y1: NaN, x2: 10, y2: 10, tone: "ink", order: 0 },
      ]),
      "narrow"
    );
    expect(problems.some((p) => p.includes("tiny") && p.includes("px"))).toBe(true);
    expect(problems.some((p) => p.includes("this runs off") && p.includes("runs from"))).toBe(true);
    expect(problems.some((p) => p.includes("NaN"))).toBe(true);
  });
  it("flags the wrong canvas", () => {
    expect(layoutProblems(base([]), "wide")[0]).toMatch(/not 592/);
  });
});
