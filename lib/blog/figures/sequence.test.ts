import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import Sequence, { Message, Work } from "@/components/blog/figures/Sequence";
import { layoutProblems } from "./check";
import type { Mark } from "./marks";
import { layoutSequence, parseSequence } from "./sequence";

type Raw = { part: string; props: Record<string, unknown> };
const msg = (from: string, to: string, label: string, extra: Record<string, unknown> = {}): Raw => ({ part: "Message", props: { from, to, label, ...extra } });
const work = (on: string, label: string, extra: Record<string, unknown> = {}): Raw => ({ part: "Work", props: { on, label, ...extra } });
const lines = (marks: Mark[]) => marks.filter((m): m is Extract<Mark, { type: "line" }> => m.type === "line");
const texts = (marks: Mark[]) => marks.filter((m): m is Extract<Mark, { type: "text" }> => m.type === "text");

describe("parseSequence", () => {
  const ok = [msg("A", "B", "hi")];
  const bad: [string, unknown, Raw[], RegExp][] = [
    ["one actor", "A", ok, /2 to 4 actors/],
    ["five actors", "A, B, C, D, E", ok, /2 to 4 actors/],
    ["a duplicate actor", "A, a", ok, /named twice/],
    ["a long actor name", "Browser running the storefront, B", [msg("B", "Browser running the storefront", "x")], /longer than 16/],
    ["an unknown actor", "A, B", [msg("A", "Server", "hi")], /<Message> 1: to="Server" is not one of the actors/],
    ["a message to itself", "A, B", [msg("A", "A", "hi")], /use <Work>/],
    ["no items", "A, B", [], /1 to 14/],
    ["fifteen items", "A, B", Array.from({ length: 15 }, () => msg("A", "B", "x")), /1 to 14/],
    ["two accents", "A, B", [msg("A", "B", "x", { accent: true }), work("B", "y", { accent: true })], /only one part/],
    ["a Work on no actor", "A, B", [work("C", "y")], /<Work> 1: on="C"/],
  ];
  for (const [name, actors, raw, message] of bad) {
    it(`refuses ${name}`, () => expect(() => parseSequence("T", actors, raw)).toThrow(message));
  }
});

// The nudge post's first diagram, as data.
const nudge = parseSequence("Nudges", "Browser, Backend", [
  msg("Browser", "Backend", "GET /nudges/active"),
  work("Backend", "read the account", { note: "plan, credits, milestones" }),
  work("Backend", "who qualifies?"),
  work("Backend", "drop the dead ones", { note: "finished / capped / in quiet period" }),
  work("Backend", "pacing", { note: "quiet window? daily cap?" }),
  work("Backend", "sort by priority", { accent: true }),
  msg("Backend", "Browser", "[ { id, pattern, placement, routes, content } ]", { dashed: true }),
  work("Browser", "keep the ones whose routes match this page", { note: "one per slot, highest priority wins" }),
  msg("Browser", "Backend", "POST /nudges/:id/view", { note: "count + 1, stop at the limit" }),
  msg("Browser", "Backend", "POST /nudges/:id/dismiss", { note: "quiet until now + N days" }),
]);

describe("layoutSequence wide", () => {
  const layout = layoutSequence(nudge, "wide");
  const ls = lines(layout.marks);
  const lifelines = ls.filter((l) => l.tone === "faint");
  it("draws one lifeline per actor down to the bottom", () => {
    expect(lifelines).toHaveLength(2);
    for (const l of lifelines) {
      expect(l.x1).toBe(l.x2);
      expect(l.y2).toBeGreaterThan(layout.height - 2);
    }
  });
  it("runs each message from its sender's lifeline to the receiver's, in order", () => {
    const [left, right] = lifelines.map((l) => l.x1);
    const calls = ls.filter((l) => l.tone !== "faint");
    expect(calls[0].x1).toBe(left);
    expect(calls[0].x2).toBeGreaterThan(right - 2);
    expect(calls[1].x1).toBe(right);
    expect(calls[1].dashed).toBe(true);
    expect(calls.map((c) => c.y1)).toEqual([...calls.map((c) => c.y1)].sort((a, b) => a - b));
  });
  it("writes a Work on the side with room", () => {
    const [left, right] = lifelines.map((l) => l.x1);
    const first = texts(layout.marks).find((t) => t.text === "read the account")!;
    expect(first.anchor).toBe("end");
    expect(first.x).toBeLessThan(right);
    const browser = texts(layout.marks).find((t) => t.text.startsWith("keep the ones"))!;
    expect(browser.anchor).toBe("start");
    expect(browser.x).toBeGreaterThan(left);
  });
});

describe("layoutSequence narrow", () => {
  const layout = layoutSequence(nudge, "narrow");
  it("is a transcript: no lifelines, a header per item, top to bottom", () => {
    expect(lines(layout.marks).every((l) => l.x1 === l.x2 && l.x1 < 10)).toBe(true);
    const heads = texts(layout.marks).filter((t) => /^[A-Z0-9]/.test(t.text) && t.size === 12 && t.tone !== "soft");
    expect(heads[0].text).toBe("BROWSER -> BACKEND");
    expect(heads[1].text).toBe("1 · BACKEND");
    expect(heads.map((h) => h.y)).toEqual([...heads.map((h) => h.y)].sort((a, b) => a - b));
  });
});

describe("layoutSequence fits", () => {
  for (const variant of ["wide", "narrow"] as const) {
    it(`fits the nudge diagram (${variant})`, () => expect(layoutProblems(layoutSequence(nudge, variant), variant)).toEqual([]));
    it(`fits four actors with long names (${variant})`, () => {
      const four = parseSequence("Four", "Browser, Edge worker, Backend, Postgres", [
        msg("Browser", "Edge worker", "GET /nudges/active?route=/dashboard/settings"),
        msg("Edge worker", "Backend", "forward"),
        work("Postgres", "select the account's nudges and their counters"),
        work("Browser", "draw it"),
        msg("Postgres", "Browser", "a very long reply that crosses every lane", { dashed: true }),
      ]);
      expect(layoutProblems(layoutSequence(four, variant), variant)).toEqual([]);
    });
  }
});

describe("<Sequence>", () => {
  it("draws both layouts", () => {
    const out = renderToStaticMarkup(
      createElement(Sequence, { title: "Calls", caption: "One call.", actors: "A, B" }, [
        createElement(Message, { key: 1, from: "A", to: "B", label: "hi" }),
        createElement(Work, { key: 2, on: "B", label: "think" }),
      ])
    );
    expect(out.match(/<svg[^>]*class="fig-svg/g)).toHaveLength(2);
  });
  it("fails a Work outside a Sequence", () => {
    expect(() => renderToStaticMarkup(createElement(Work, { on: "B", label: "x" }))).toThrow(/inside <Sequence>/);
  });
});

describe("sequenceCount", () => {
  it("counts messages, then numbered steps, omitting a zero part", async () => {
    const { sequenceCount } = await import("./sequence");
    const items = [
      ...["a", "b", "c", "d"].map((l) => msg("A", "B", l)),
      ...["1", "2", "3", "4", "5", "6"].map((l) => work("B", l)),
    ];
    expect(sequenceCount(parseSequence("T", "A, B", items))).toBe("4 messages · 6 steps");
    expect(sequenceCount(parseSequence("T", "A, B", [msg("A", "B", "x"), msg("B", "A", "y")]))).toBe("2 messages");
    expect(sequenceCount(parseSequence("T", "A, B", [msg("A", "B", "x")]))).toBe("1 message");
  });
});
