import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createElement, type ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import Flow, { Lane, Step } from "@/components/blog/figures/Flow";
import { flowCount, parseFlow, type FlowPart } from "./flow";

const css = readFileSync(resolve(__dirname, "../../../app/globals.css"), "utf8");

const step = (label: string, extra: Record<string, unknown> = {}): FlowPart => ({ part: "Step", props: { label, ...extra } });
const lane = (label: string | undefined, parts: FlowPart[]): FlowPart => ({ part: "Lane", props: label === undefined ? {} : { label }, parts });
const steps = (n: number, prefix = "s") => Array.from({ length: n }, (_, i) => step(`${prefix}${i + 1}`));

/** The spec's Truffy flow: one step, then a question lane and an email lane that end. */
const truffy: FlowPart[] = [
  step("/api/chat", { note: "Every message hits one route, which decides what you are asking for." }),
  lane("a question", [step("Gemini", { note: "Answers from the site's memory file." }), step("stream")]),
  lane("an email", [
    step("collect"),
    step("validate", { note: "Each field, before it is accepted.", fails: "asks for that field again" }),
    step("preview", { accent: true }),
  ]),
];
/** Two steps, lanes of 2 and 1, then two steps: a fork that joins. */
const joined: FlowPart[] = [step("a"), step("b"), lane("hit", steps(2, "h")), lane("miss", steps(1, "m")), step("c"), step("d")];

describe("parseFlow refuses", () => {
  const long = "x".repeat(23);
  const bad: [string, FlowPart[], RegExp][] = [
    ["no steps", [], /2 to 6/],
    ["one step and no fork", [step("a")], /2 to 6/],
    ["seven main steps", steps(7), /2 to 6|at most 6/],
    ["a fork with no step before it", [lane("a", steps(1)), lane("b", steps(1))], /before/],
    ["a split fork", [step("a"), lane("x", steps(1)), step("b"), lane("y", steps(1))], /one fork per figure/],
    ["one lane", [step("a"), lane("x", steps(1))], /2 or 3 lanes/],
    ["four lanes", [step("a"), ...["w", "x", "y", "z"].map((l) => lane(l, steps(1)))], /2 or 3 lanes/],
    ["an empty lane", [step("a"), lane("x", []), lane("y", steps(1))], /1 to 5/],
    ["a lane of six", [step("a"), lane("x", steps(6)), lane("y", steps(1))], /1 to 5/],
    ["a lane in a lane", [step("a"), lane("x", [lane("y", steps(1))]), lane("z", steps(1))], /split it into two figures/],
    ["a lane with no label", [step("a"), lane(undefined, steps(1)), lane("y", steps(1))], /label/],
    ["two accents", [step("a", { accent: true }), lane("x", [step("b", { accent: true })]), lane("y", steps(1))], /accent/],
    ["one copy", [step("a", { copies: "one" }), step("b")], /2 to 4/],
    ["five copies", [step("a", { copies: "a, b, c, d, e" }), step("b")], /2 to 4/],
    ["a trailing comma in copies", [step("a", { copies: "a, b," }), step("b")], /empty/],
    ["a blank copy", [step("a", { copies: "a,,b" }), step("b")], /empty/],
    ["a copy named twice", [step("a", { copies: "a, b, a" }), step("b")], /twice/],
    ["a long word in a name", [step(long), step("b")], /22 characters/],
    ["a long word in a note", [step("a", { note: `see ${long}` }), step("b")], /22 characters/],
    ["a long word in a copy", [step("a", { copies: `b, ${long}` }), step("b")], /22 characters/],
    ["a long word in a lane label", [step("a"), lane(long, steps(1)), lane("y", steps(1))], /22 characters/],
    ["a long word in fails", [step("a", { fails: long }), step("b")], /22 characters/],
  ];
  for (const [name, parts, message] of bad) {
    it(name, () => {
      expect(() => parseFlow("T", parts)).toThrow(/Flow "T"/);
      expect(() => parseFlow("T", parts)).toThrow(message);
    });
  }
});

describe("parseFlow reads", () => {
  it("numbers a fork that ends, with both draw orders", () => {
    const d = parseFlow("T", truffy);
    expect(d.before.map((s) => [s.n, s.at, s.copies])).toEqual([["1", { par: 0, stack: 0 }, []]]);
    expect(d.lanes.map((l) => l.letter)).toEqual(["A", "B"]);
    expect(d.lanes[0].steps.map((s) => [s.n, s.at])).toEqual([
      ["A1", { par: 1, stack: 1 }],
      ["A2", { par: 2, stack: 2 }],
    ]);
    expect(d.lanes[0].end).toEqual({ par: 3, stack: 3 });
    expect(d.lanes[1].steps.map((s) => [s.n, s.at])).toEqual([
      ["B1", { par: 1, stack: 3 }],
      ["B2", { par: 2, stack: 4 }],
      ["B3", { par: 3, stack: 5 }],
    ]);
    expect(d.lanes[1].steps[1].fails).toBe("asks for that field again");
    expect(d.lanes[1].steps[2].accent).toBe(true);
    expect(d.lanes[1].end).toEqual({ par: 4, stack: 6 });
    expect(d.after).toEqual([]);
  });
  it("carries the numbering on after a join", () => {
    const d = parseFlow("T", joined);
    expect(d.after.map((s) => [s.n, s.at])).toEqual([
      ["3", { par: 4, stack: 5 }],
      ["4", { par: 5, stack: 6 }],
    ]);
  });
  it("splits copies on commas", () => {
    expect(parseFlow("T", [step("NudgeSlot", { copies: "top_banner, bottom_toast, floating" }), step("b")]).before[0].copies).toEqual([
      "top_banner",
      "bottom_toast",
      "floating",
    ]);
  });
  it("counts steps for the card", () => {
    expect(flowCount(parseFlow("T", steps(4)))).toBe("4 steps");
    expect(flowCount(parseFlow("T", truffy))).toBe("1 fork · 6 steps");
  });
});

/** Turns test parts into MDX-like elements. */
function el(p: FlowPart): ReactElement {
  return p.part === "Step" ? createElement(Step, p.props) : createElement(Lane, p.props, ...p.parts.map(el));
}
const render = (parts: FlowPart[]) => renderToStaticMarkup(createElement(Flow, { title: "T", caption: "C." }, ...parts.map(el)));

describe("<Flow>", () => {
  const out = render(truffy);
  it("is a list named by the title, in the card with its count", () => {
    expect(out.match(/<ol class="flow-steps" aria-label="T"/g)).toHaveLength(1);
    expect(out).not.toContain('role="img"');
    expect(out).toContain("1 fork · 6 steps");
    expect(out).toContain("<figcaption");
  });
  it("hides the numbered dots from screen readers, and heads each lane", () => {
    for (const dot of out.match(/<span class="flow-dot[^>]*>[^<]*</g) ?? []) expect(dot).toContain('aria-hidden="true"');
    expect(out).toMatch(/flow-dot[^>]*>B3</);
    expect(out).toContain("A · a question");
    expect(out).toContain("B · an email");
  });
  it("puts the lanes inside the step they fork from, and ends each one", () => {
    const li = out.indexOf('<li class="flow-step');
    expect(out.indexOf("flow-lanes")).toBeGreaterThan(li);
    expect(out).toMatch(/class="flow"[^>]*data-lanes="2"[^>]*data-fork="end"|data-fork="end"[^>]*data-lanes="2"/);
    expect(out.match(/class="flow-end/g)).toHaveLength(2);
    expect(out).not.toContain("after A");
  });
  it("says where a joined step comes from", () => {
    const j = render(joined);
    expect(j).toContain('data-fork="join"');
    expect(j).toContain("after A or B");
    expect(j).toContain("flow-join");
    // The stub of main rail under the join draws with the join, not with the fork.
    const join = j.match(/class="flow-join[^"]*"[^>]*style="([^"]*)"/)?.[1];
    expect(j.match(/class="flow-carry[^"]*"[^>]*style="([^"]*)"/)?.[1]).toBe(join);
    const three = render([step("a"), lane("x", steps(1)), lane("y", steps(1)), lane("z", steps(1)), step("b")]);
    expect(three).toContain("after A, B or C");
  });
  it("draws copies as chips, the first in the accent on an accent step, and the side note", () => {
    const c = render([step("NudgeSlot", { copies: "top, bottom", accent: true }), step("b", { copies: "x, y" }), step("c", { fails: "asks again" })]);
    expect(c.match(/class="flow-copy"/g)).toHaveLength(4);
    expect(c.match(/data-accent="true"[^>]*>top</g)).toHaveLength(1);
    expect(c).not.toMatch(/data-accent="true"[^>]*>x</);
    expect(out).toContain("fails: asks for that field again");
  });
  it("writes both draw orders on each drawn part, capped", () => {
    expect(out).toMatch(/--i-par:3;--i-stack:5/);
    const long = render([step("a"), lane("x", steps(5)), lane("y", steps(5)), lane("z", steps(3))]);
    expect(long).toContain("--i-stack:12");
    expect(long).not.toMatch(/--i-(par|stack):1[3-9]/);
  });
  it("fails a Step or Lane outside a Flow", () => {
    expect(() => renderToStaticMarkup(createElement(Step, { label: "a" }))).toThrow(/<Step> must sit inside <Flow>/);
    expect(() => renderToStaticMarkup(createElement(Lane, { label: "a" }))).toThrow(/<Lane> must sit inside <Flow>/);
  });
});

describe("Flow CSS", () => {
  const flowRules = css.slice(css.indexOf("/* Flow"), css.indexOf("/* Media"));
  it("lays lanes side by side only when each gets room, and draws in their order", () => {
    expect(flowRules).toContain("container: flow / inline-size;");
    expect(flowRules).toMatch(/@container flow \(min-width: 33rem\) \{[^@]*\[data-lanes="2"\][^@]*--i: var\(--i-par\)/);
    expect(flowRules).toMatch(/@container flow \(min-width: 49rem\) \{[^@]*\[data-lanes="3"\][^@]*--i: var\(--i-par\)/);
    expect(flowRules).toMatch(/\.flow-draw \{\s*--i: var\(--i-stack\);/);
  });
  it("sizes the dots in rem, so they grow with the reader's text", () => {
    expect(flowRules).toMatch(/\.flow-dot \{[^}]*size-6/);
  });
  it("ends each lane's dot under its own last step: only a join stretches lanes to the tallest", () => {
    expect(flowRules).not.toMatch(/\n\.post-prose \.flow-lane-box > \.flow-steps(?: > \.flow-step:last-child)? \{[^}]*flex: 1/);
    expect(flowRules).toMatch(/\.flow\[data-fork="join"\] \.flow-lane-box > \.flow-steps \{[^}]*flex: 1/);
    expect(flowRules).toMatch(/\.flow\[data-fork="join"\] \.flow-lane-box > \.flow-steps > \.flow-step:last-child \{[^}]*flex: 1/);
  });
  it("side by side, the main rail stops at the fork and comes back only below the join", () => {
    for (const n of ["2", "3"]) {
      const carry = flowRules.match(new RegExp(`\\.flow\\[data-lanes="${n}"\\] \\.flow-carry \\{[^}]*\\}`))?.[0] ?? "";
      expect(carry).toContain("bottom: 0;");
      expect(carry).toContain("height: calc(var(--flow-step-gap) / 2);");
      expect(carry).not.toContain("top: 0;");
    }
  });
  it("animates opacity and transform only, and hides nothing unless armed", () => {
    expect(flowRules).not.toMatch(/transition[^;]*\b(height|width|top|left)\b/);
    for (const rule of flowRules.match(/[^{}]+\{[^{}]*(opacity: 0|scale)[^{}]*\}/g) ?? []) {
      expect(rule).toContain('[data-draw="armed"]');
    }
  });
});
