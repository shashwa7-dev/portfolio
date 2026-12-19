import { atMostOneAccent, flag, optionalText, plural, text } from "./parse";

/**
 * A Flow as steps down a numbered rail (spec 2026-12-19-flow-steps-design).
 * Its MDX parts, read in order: main `Step`s, at most one fork of 2 or 3
 * `Lane`s, and main `Step`s after it, which make the lanes join.
 */
export type FlowPart =
  | { part: "Step"; props: Record<string, unknown> }
  | { part: "Lane"; props: Record<string, unknown>; parts: FlowPart[] };

/** A part's place in the draw-in: with the lanes side by side (`par`), or stacked one after another (`stack`). */
export type DrawAt = { par: number; stack: number };

export type FlowStep = {
  /** "1", "2", or "A1" in a lane. */
  n: string;
  label: string;
  note?: string;
  accent: boolean;
  copies: string[];
  fails?: string;
  at: DrawAt;
};
export type FlowLane = { letter: "A" | "B" | "C"; label: string; steps: FlowStep[]; end: DrawAt };
export type FlowData = { before: FlowStep[]; lanes: FlowLane[]; after: FlowStep[] };

/**
 * `maxWord`: no word of any Flow text may break inside itself, so none may be
 * wider than the narrowest column, a stacked lane on a 320px phone (about
 * 184px, 23 Plex Mono characters at 13px).
 */
export const FLOW_LIMITS = {
  maxMain: 6,
  minMainNoFork: 2,
  minLanes: 2,
  maxLanes: 3,
  minLaneSteps: 1,
  maxLaneSteps: 5,
  minCopies: 2,
  maxCopies: 4,
  maxWord: 22,
} as const;

const LETTERS = ["A", "B", "C"] as const;

function words(value: string | undefined, key: string, at: string): void {
  if (!value) return;
  const long = value.split(/\s+/).find((w) => w.length > FLOW_LIMITS.maxWord);
  if (long) throw new Error(`${at}: "${long}" in ${key} is over ${FLOW_LIMITS.maxWord} characters, so it would break inside the word`);
}

function readStep(props: Record<string, unknown>, at: string): Omit<FlowStep, "n" | "at"> {
  const label = text(props, "label", at);
  const note = optionalText(props, "note", at);
  const fails = optionalText(props, "fails", at);
  const rawCopies = optionalText(props, "copies", at);
  const copies = rawCopies === undefined ? [] : rawCopies.split(",").map((c) => c.trim());
  if (rawCopies !== undefined) {
    if (copies.some((c) => !c)) throw new Error(`${at}: copies="${rawCopies}" has an empty copy`);
    if (new Set(copies).size !== copies.length) throw new Error(`${at}: copies="${rawCopies}" names a copy twice`);
    if (copies.length < FLOW_LIMITS.minCopies || copies.length > FLOW_LIMITS.maxCopies) {
      throw new Error(`${at}: copies takes ${FLOW_LIMITS.minCopies} to ${FLOW_LIMITS.maxCopies} names, has ${copies.length}`);
    }
  }
  words(label, "label", at);
  words(note, "note", at);
  words(fails, "fails", at);
  for (const c of copies) words(c, "copies", at);
  return { label, note, accent: flag(props, "accent"), copies, fails };
}

export function parseFlow(title: string, parts: FlowPart[]): FlowData {
  const where = `Flow "${title}"`;
  const firstLane = parts.findIndex((p) => p.part === "Lane");
  const lastLane = parts.findLastIndex((p) => p.part === "Lane");
  if (firstLane >= 0 && parts.slice(firstLane, lastLane + 1).some((p) => p.part !== "Lane")) {
    throw new Error(`${where}: one fork per figure: its lanes go together, with no step between them`);
  }
  const forked = firstLane >= 0;
  const beforeParts = forked ? parts.slice(0, firstLane) : parts;
  const laneParts = forked ? (parts.slice(firstLane, lastLane + 1) as Extract<FlowPart, { part: "Lane" }>[]) : [];
  const afterParts = forked ? parts.slice(lastLane + 1) : [];

  const main = beforeParts.length + afterParts.length;
  if (!forked && (main < FLOW_LIMITS.minMainNoFork || main > FLOW_LIMITS.maxMain)) {
    throw new Error(`${where}: needs ${FLOW_LIMITS.minMainNoFork} to ${FLOW_LIMITS.maxMain} steps, has ${main}`);
  }
  if (forked) {
    if (beforeParts.length === 0) throw new Error(`${where}: a fork needs a step before it to fork from`);
    if (main > FLOW_LIMITS.maxMain) throw new Error(`${where}: at most ${FLOW_LIMITS.maxMain} main steps, has ${main}`);
    if (laneParts.length < FLOW_LIMITS.minLanes || laneParts.length > FLOW_LIMITS.maxLanes) {
      throw new Error(`${where}: a fork has 2 or 3 lanes, has ${laneParts.length}`);
    }
  }

  const lanesRead = laneParts.map((lane, j) => {
    const at = `${where}, lane ${LETTERS[j]}`;
    const label = text(lane.props, "label", at);
    words(label, "label", at);
    if (lane.parts.some((p) => p.part === "Lane")) throw new Error(`${at}: a lane cannot fork again; split it into two figures`);
    if (lane.parts.length < FLOW_LIMITS.minLaneSteps || lane.parts.length > FLOW_LIMITS.maxLaneSteps) {
      throw new Error(`${at}: a lane has ${FLOW_LIMITS.minLaneSteps} to ${FLOW_LIMITS.maxLaneSteps} steps, has ${lane.parts.length}`);
    }
    return { label, steps: lane.parts.map((p, m) => readStep(p.props, `${at} step ${m + 1}`)) };
  });

  const k = beforeParts.length;
  const lengths = lanesRead.map((l) => l.steps.length);
  const longest = Math.max(0, ...lengths);
  const total = lengths.reduce((a, b) => a + b, 0);
  const sumBefore = (j: number) => lengths.slice(0, j).reduce((a, b) => a + b, 0);

  const before = beforeParts.map((p, i) => ({ ...readStep(p.props, `${where}, step ${i + 1}`), n: String(i + 1), at: { par: i, stack: i } }));
  const lanes: FlowLane[] = lanesRead.map((l, j) => ({
    letter: LETTERS[j],
    label: l.label,
    steps: l.steps.map((s, m) => ({ ...s, n: `${LETTERS[j]}${m + 1}`, at: { par: k + m, stack: k + sumBefore(j) + m } })),
    end: { par: k + lengths[j], stack: k + sumBefore(j + 1) },
  }));
  const after = afterParts.map((p, i) => ({
    ...readStep(p.props, `${where}, step ${k + i + 1}`),
    n: String(k + i + 1),
    at: forked ? { par: k + longest + i, stack: k + total + i } : { par: k + i, stack: k + i },
  }));

  atMostOneAccent([...before, ...lanes.flatMap((l) => l.steps), ...after].map((s) => s.accent), where);
  return { before, lanes, after };
}

/** The card's count: "4 steps", or "1 fork · 6 steps" counting every lane's steps. */
export function flowCount(d: FlowData): string {
  const n = d.before.length + d.after.length + d.lanes.reduce((a, l) => a + l.steps.length, 0);
  return d.lanes.length ? `1 fork · ${plural(n, "step")}` : plural(n, "step");
}
