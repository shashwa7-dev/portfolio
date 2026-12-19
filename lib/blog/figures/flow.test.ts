import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import Flow, { Step } from "@/components/blog/figures/Flow";
import { layoutProblems } from "./check";
import { layoutFlow, parseFlow, type FlowStep } from "./flow";
import type { Mark } from "./marks";

const step = (label: string, extra: Partial<FlowStep> = {}): FlowStep => ({ label, branch: false, accent: false, ...extra });
const rects = (marks: Mark[]) => marks.filter((m): m is Extract<Mark, { type: "rect" }> => m.type === "rect");
const texts = (marks: Mark[]) => marks.filter((m): m is Extract<Mark, { type: "text" }> => m.type === "text");

describe("parseFlow", () => {
  const bad: [string, Record<string, unknown>[]][] = [
    ["no steps", []],
    ["one main step", [{ label: "a" }]],
    ["six main steps", Array.from({ length: 6 }, (_, i) => ({ label: `s${i}` }))],
    ["four branches", [{ label: "a" }, ...Array.from({ length: 4 }, () => ({ label: "b", branch: true })), { label: "c" }]],
    ["a branch first", [{ label: "a", branch: true }, { label: "b" }, { label: "c" }]],
    ["two accents", [{ label: "a", accent: true }, { label: "b", accent: true }]],
    ["an empty label", [{ label: "a" }, { label: " " }]],
  ];
  for (const [name, raw] of bad) {
    it(`refuses ${name}`, () => expect(() => parseFlow("T", raw)).toThrow(/Flow "T"/));
  }
  it("reads labels, notes and flags", () => {
    expect(parseFlow("T", [{ label: "a", note: "n" }, { label: "b", branch: true }, { label: "c", accent: true }])).toEqual([
      { label: "a", note: "n", branch: false, accent: false },
      { label: "b", note: undefined, branch: true, accent: false },
      { label: "c", note: undefined, branch: false, accent: true },
    ]);
  });
});

const four = [step("Receive", { note: "the raw event" }), step("Retry", { branch: true }), step("Dedupe", { accent: true }), step("Pace"), step("Send")];

describe("layoutFlow wide", () => {
  const { marks } = layoutFlow(four, "wide");
  const boxes = rects(marks);
  const main = boxes.filter((b) => b.y < 2);
  it("puts the main steps in one row, joined by arrows", () => {
    expect(main).toHaveLength(4);
    expect(main.map((b) => b.x)).toEqual([...main.map((b) => b.x)].sort((a, b) => a - b));
    expect(marks.filter((m) => m.type === "head")).toHaveLength(3);
  });
  it("numbers them 01 to 04", () => {
    expect(texts(marks).filter((t) => /^0\d$/.test(t.text)).map((t) => t.text)).toEqual(["01", "02", "03", "04"]);
  });
  it("hangs a branch under its parent on a dashed line", () => {
    const branch = boxes.find((b) => b.y > 2)!;
    expect(branch.x).toBe(main[0].x);
    expect(branch.y).toBeGreaterThan(main[0].y + main[0].h);
    expect(marks.some((m) => m.type === "line" && m.dashed)).toBe(true);
  });
  it("paints the accent step", () => {
    expect(boxes.filter((b) => b.fill === "accentBox")).toHaveLength(1);
    expect(main[1].fill).toBe("accentBox");
  });
});

describe("layoutFlow narrow", () => {
  const boxes = rects(layoutFlow(four, "narrow").marks);
  it("stacks the main steps in a column and indents the branch", () => {
    const main = boxes.filter((b) => b.x < 1);
    expect(main).toHaveLength(4);
    expect(main.map((b) => b.y)).toEqual([...main.map((b) => b.y)].sort((a, b) => a - b));
    const branch = boxes.find((b) => b.x > 1)!;
    expect(branch.y).toBeGreaterThan(main[0].y);
    expect(branch.y).toBeLessThan(main[1].y);
  });
});

describe("layoutFlow fits", () => {
  const long = [
    step("keep the ones whose routes match /nudges/:id/dismiss/everything", { note: "a note that also runs well past the width of one box" }),
    step("b"),
  ];
  for (const variant of ["wide", "narrow"] as const) {
    it(`keeps a long label inside its box (${variant})`, () => {
      const layout = layoutFlow(long, variant);
      expect(layoutProblems(layout, variant)).toEqual([]);
      const first = rects(layout.marks)[0];
      for (const t of texts(layout.marks).filter((t) => t.order === first.order)) {
        expect(t.x + t.text.length * 0.6 * t.size).toBeLessThanOrEqual(first.x + first.w);
        expect(t.y).toBeLessThanOrEqual(first.y + first.h);
      }
    });
    it(`fits five steps with notes and three branches (${variant})`, () => {
      const big = [
        step("Receive", { note: "the raw event" }),
        step("Retry", { branch: true, note: "on a 5xx" }),
        step("Drop", { branch: true }),
        step("Park", { branch: true }),
        step("Dedupe", { accent: true }),
        step("Pace", { note: "quiet window, daily cap" }),
        step("Sort"),
        step("Send", { note: "one per slot" }),
      ];
      expect(layoutProblems(layoutFlow(big, variant), variant)).toEqual([]);
    });
  }
});

describe("<Flow>", () => {
  it("draws both layouts with a caption", () => {
    const out = renderToStaticMarkup(
      createElement(Flow, { title: "Steps", caption: "Two steps." }, [
        createElement(Step, { key: 1, label: "a" }),
        createElement(Step, { key: 2, label: "b" }),
      ])
    );
    expect(out.match(/<svg[^>]*class="fig-svg/g)).toHaveLength(2);
    expect(out.match(/<figcaption/g)).toHaveLength(1);
  });
  it("fails a Step outside a Flow", () => {
    expect(() => renderToStaticMarkup(createElement(Step, { label: "a" }))).toThrow(/inside <Flow>/);
  });
});
