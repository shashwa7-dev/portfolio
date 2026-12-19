import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import Bars, { Bar } from "@/components/blog/figures/Bars";
import Grid from "@/components/blog/figures/Grid";
import { layoutBars, parseBars } from "./bars";
import { layoutProblems } from "./check";
import { layoutGrid, parseGrid } from "./grid";
import type { Mark } from "./marks";

const rects = (marks: Mark[]) => marks.filter((m): m is Extract<Mark, { type: "rect" }> => m.type === "rect");
const texts = (marks: Mark[]) => marks.filter((m): m is Extract<Mark, { type: "text" }> => m.type === "text");

describe("parseGrid", () => {
  for (const total of [undefined, "0", "201", "4.5", "4x", "1,000"]) {
    it(`refuses total=${total}`, () => expect(() => parseGrid("T", { total })).toThrow(/Grid "T"/));
  }
  it("refuses a highlight above the total", () => expect(() => parseGrid("T", { total: "4", highlight: "5" })).toThrow(/highlight/));
  it("counts just the total with nothing highlighted", () => {
    expect(texts(layoutGrid(parseGrid("T", { total: "48" }), "wide").marks)[0].text).toBe("48");
  });
  it("defaults the highlight to none", () => expect(parseGrid("T", { total: "4" })).toEqual({ total: 4, highlight: 0, label: undefined }));
});

describe("layoutGrid", () => {
  const data = parseGrid("T", { total: "48", highlight: "12", label: "sends" });
  it("draws one square per unit, the first ones lit", () => {
    const cells = rects(layoutGrid(data, "wide").marks);
    expect(cells).toHaveLength(48);
    expect(cells.filter((c) => c.fill === "accentCell")).toHaveLength(12);
    expect(cells.slice(0, 12).every((c) => c.fill === "accentCell")).toBe(true);
  });
  it("holds 25 to a row wide and 10 narrow", () => {
    for (const [variant, cols] of [["wide", 25], ["narrow", 10]] as const) {
      const cells = rects(layoutGrid(data, variant).marks);
      expect(cells.filter((c) => c.y === cells[0].y)).toHaveLength(cols);
    }
  });
  it("heads it with the count, then the label", () => {
    const [count, label] = texts(layoutGrid(data, "wide").marks);
    expect(count).toMatchObject({ text: "12 of 48", tone: "ink" });
    expect(label).toMatchObject({ text: "sends", tone: "soft" });
  });
});

describe("parseBars", () => {
  const two = [{ label: "a", value: "1" }, { label: "b", value: "2" }];
  it("refuses one bar or nine", () => {
    expect(() => parseBars("T", undefined, two.slice(0, 1))).toThrow(/2 to 8/);
    expect(() => parseBars("T", undefined, Array.from({ length: 9 }, () => two[0]))).toThrow(/2 to 8/);
  });
  it("refuses a value with a thousands separator, and says what to write", () => {
    expect(() => parseBars("T", undefined, [{ label: "a", value: "1,840" }, two[1]])).toThrow(/bar 1: value="1,840" is not a plain number \(write 1840\)/);
  });
  it("refuses negative and non-numbers", () => {
    expect(() => parseBars("T", undefined, [{ label: "a", value: "-1" }, two[1]])).toThrow(/0 or more/);
    expect(() => parseBars("T", undefined, [{ label: "a", value: "Infinity" }, two[1]])).toThrow(/plain number/);
  });
  it("refuses a unit too long for the phone layout", () => {
    expect(() => parseBars("T", "milliseconds per request", two)).toThrow(/longer than 12/);
  });
  it("refuses two accents", () => {
    expect(() => parseBars("T", undefined, [{ ...two[0], accent: true }, { ...two[1], accent: true }])).toThrow(/only one part/);
  });
});

describe("layoutBars", () => {
  for (const variant of ["wide", "narrow"] as const) {
    it(`survives all zeros and a giant (${variant})`, () => {
      for (const values of [[0, 0], [1, 100]]) {
        const data = parseBars("T", "ms", values.map((v, i) => ({ label: `b${i}`, value: String(v) })));
        const layout = layoutBars(data, variant);
        expect(layoutProblems(layout, variant)).toEqual([]);
        const bars = rects(layout.marks);
        expect(bars.every((b) => Number.isFinite(b.w) && b.w >= 0)).toBe(true);
        expect(texts(layout.marks).filter((t) => t.text.endsWith(" ms")).map((t) => t.text)).toEqual(values.map((v) => `${v} ms`));
      }
    });
    it(`fits eight long labels and a 200-cell grid (${variant})`, () => {
      const data = parseBars("T", "requests", Array.from({ length: 8 }, (_, i) => ({ label: `a label of twenty ${i}`, value: String(1840 * (i + 1)) })));
      expect(layoutProblems(layoutBars(data, variant), variant)).toEqual([]);
      expect(layoutProblems(layoutGrid(parseGrid("T", { total: "200", highlight: "37", label: "a fairly long label for a grid of cells" }), variant), variant)).toEqual([]);
    });
  }
  it("formats values and keeps them in ink", () => {
    const data = parseBars("T", "ms", [{ label: "Before", value: "1840" }, { label: "After", value: "210", accent: true }]);
    const { marks } = layoutBars(data, "wide");
    const value = texts(marks).find((t) => t.text === "1,840 ms")!;
    expect(value.tone).toBe("ink");
    expect(rects(marks).map((r) => r.fill)).toEqual(["bar", "accentBar"]);
  });
  it("lines labels up on the left (wide) and over each bar (narrow)", () => {
    const data = parseBars("T", undefined, [{ label: "Before", value: "1840" }, { label: "After", value: "210" }]);
    const wide = layoutBars(data, "wide").marks;
    const bars = rects(wide);
    expect(bars[0].x).toBe(bars[1].x);
    expect(bars[0].w).toBeGreaterThan(bars[1].w);
    expect(texts(wide).find((t) => t.text === "Before")!.anchor).toBe("end");
    const narrow = layoutBars(data, "narrow").marks;
    expect(texts(narrow).find((t) => t.text === "After")!.y).toBeLessThan(rects(narrow)[1].y);
  });
});

describe("<Grid> and <Bars>", () => {
  it("draw both layouts", () => {
    const grid = renderToStaticMarkup(createElement(Grid, { title: "G", caption: "c.", total: "10", highlight: "3" }));
    const bars = renderToStaticMarkup(
      createElement(Bars, { title: "B", caption: "c.", unit: "ms" }, [
        createElement(Bar, { key: 1, label: "a", value: "1" }),
        createElement(Bar, { key: 2, label: "b", value: "2" }),
      ])
    );
    expect(grid.match(/<svg[^>]*class="fig-svg/g)).toHaveLength(2);
    expect(bars.match(/<svg[^>]*class="fig-svg/g)).toHaveLength(2);
  });
});

describe("counts", () => {
  it("words the Grid's and the Bars' data", async () => {
    const { gridCount } = await import("./grid");
    const { barsCount } = await import("./bars");
    expect(gridCount({ total: 48, highlight: 12, label: "sends" })).toBe("12 of 48 sends");
    expect(gridCount({ total: 30, highlight: 0 })).toBe("30 squares");
    expect(barsCount({ bars: [{ label: "a", value: 1, accent: false }, { label: "b", value: 2, accent: false }] })).toBe("2 bars");
  });
});
