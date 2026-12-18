import { CANVAS, TEXT, arrow, linesHeight, textLines, wrap, type Layout, type Mark, type Variant } from "./marks";
import { atMostOneAccent, flag, optionalText, text } from "./parse";

/** One box of a Flow. A `branch` hangs off the main step before it. */
export type FlowStep = { label: string; note?: string; branch: boolean; accent: boolean };

export const FLOW_LIMITS = { minMain: 2, maxMain: 5, maxBranches: 3 } as const;

export function parseFlow(title: string, raw: Record<string, unknown>[]): FlowStep[] {
  const where = `Flow "${title}"`;
  const steps = raw.map((props, i) => {
    const at = `${where}, step ${i + 1}`;
    return {
      label: text(props, "label", at),
      note: optionalText(props, "note", at),
      branch: flag(props, "branch"),
      accent: flag(props, "accent"),
    };
  });
  const main = steps.filter((s) => !s.branch).length;
  if (main < FLOW_LIMITS.minMain || main > FLOW_LIMITS.maxMain) {
    throw new Error(`${where}: needs ${FLOW_LIMITS.minMain} to ${FLOW_LIMITS.maxMain} main steps, has ${main}`);
  }
  if (steps[0].branch) throw new Error(`${where}: the first step cannot be a branch`);
  let run = 0;
  for (const step of steps) {
    run = step.branch ? run + 1 : 0;
    if (run > FLOW_LIMITS.maxBranches) throw new Error(`${where}: at most ${FLOW_LIMITS.maxBranches} branches per step`);
  }
  atMostOneAccent(steps.map((s) => s.accent), where);
  return steps;
}

const PAD = 10;
const GAP = 28; // between main boxes, room for the arrow (wide)
const DROP = 24; // between rows (narrow), or from a box to its branch
const STACK = 14; // between branch boxes
const INDENT = 24; // narrow branches
const SPINE = 10; // narrow: the line the main steps run down
const LEAD_BODY = 18;
const LEAD_NOTE = 17;
const EDGE = 0.5; // keeps a 1px stroke inside the canvas

type Group = { main: FlowStep; n: number; branches: FlowStep[] };

function groups(steps: FlowStep[]): Group[] {
  const out: Group[] = [];
  for (const step of steps) {
    if (step.branch) out[out.length - 1].branches.push(step);
    else out.push({ main: step, n: out.length + 1, branches: [] });
  }
  return out;
}

/** A box's text, wrapped to its inner width; its height follows. */
function content(step: FlowStep, width: number, numbered: boolean) {
  const inner = width - PAD * 2;
  const label = wrap(step.label, inner, TEXT.body);
  const note = step.note ? wrap(step.note, inner, TEXT.label) : [];
  const numberH = numbered ? TEXT.label + 6 : 0;
  const noteH = note.length ? 6 + linesHeight(note.length, TEXT.label, LEAD_NOTE) : 0;
  const height = PAD * 2 + numberH + linesHeight(label.length, TEXT.body, LEAD_BODY) + noteH;
  return { label, note, height };
}

function box(
  step: FlowStep,
  at: { x: number; y: number; w: number; h: number; n?: number },
  text: ReturnType<typeof content>,
  order: number
): Mark[] {
  const marks: Mark[] = [{ type: "rect", x: at.x, y: at.y, w: at.w, h: at.h, fill: step.accent ? "accentBox" : "box", order }];
  // Walks down the box as `content` measured it: number, label, note.
  const x = at.x + PAD;
  let top = at.y + PAD;
  if (at.n !== undefined) {
    const n = String(at.n).padStart(2, "0");
    marks.push({ type: "text", x, y: top + TEXT.label * 0.8, text: n, size: TEXT.label, tone: step.accent ? "accent" : "label", anchor: "start", order });
    top += TEXT.label + 6;
  }
  marks.push(...textLines(text.label, { x, y: top + TEXT.body * 0.8, size: TEXT.body, tone: "ink", order, leading: LEAD_BODY }));
  top += linesHeight(text.label.length, TEXT.body, LEAD_BODY);
  if (text.note.length) {
    top += 6;
    marks.push(...textLines(text.note, { x, y: top + TEXT.label * 0.8, size: TEXT.label, tone: "soft", order, leading: LEAD_NOTE }));
  }
  return marks;
}

export function layoutFlow(steps: FlowStep[], variant: Variant): Layout {
  const { width } = CANVAS[variant];
  const gs = groups(steps);
  const marks: Mark[] = [];
  let order = 0;

  if (variant === "wide") {
    const w = (width - EDGE * 2 - GAP * (gs.length - 1)) / gs.length;
    const mains = gs.map((g) => content(g.main, w, true));
    const h = Math.max(...mains.map((c) => c.height));
    let bottom = EDGE + h;
    gs.forEach((g, i) => {
      const x = EDGE + i * (w + GAP);
      if (i > 0) marks.push(...arrow(x - GAP + 4, EDGE + h / 2, x - 3, EDGE + h / 2, "soft", order++));
      marks.push(...box(g.main, { x, y: EDGE, w, h, n: g.n }, mains[i], order++));
      let y = EDGE + h;
      for (const branch of g.branches) {
        const c = content(branch, w, false);
        const top = y + (y === EDGE + h ? DROP : STACK);
        marks.push({ type: "line", x1: x + w / 2, y1: y, x2: x + w / 2, y2: top, tone: "soft", dashed: true, order: order++ });
        marks.push(...box(branch, { x, y: top, w, h: c.height }, c, order++));
        y = top + c.height;
      }
      bottom = Math.max(bottom, y);
    });
    return { width, height: Math.ceil(bottom + EDGE), marks };
  }

  // Narrow: one column. The main steps run down a spine on the left; branches
  // sit indented between their step and the next, joined by a dashed elbow.
  let y = EDGE;
  gs.forEach((g, i) => {
    const c = content(g.main, width - EDGE * 2, true);
    const top = y;
    marks.push(...box(g.main, { x: EDGE, y: top, w: width - EDGE * 2, h: c.height, n: g.n }, c, order++));
    y = top + c.height;
    const spineTop = y;
    let lastMid = y;
    for (const branch of g.branches) {
      const bc = content(branch, width - INDENT - EDGE, false);
      const btop = y + STACK;
      const mid = btop + Math.min(bc.height / 2, PAD + TEXT.body);
      marks.push({ type: "line", x1: SPINE, y1: mid, x2: INDENT, y2: mid, tone: "soft", dashed: true, order: order++ });
      marks.push(...box(branch, { x: INDENT, y: btop, w: width - INDENT - EDGE, h: bc.height }, bc, order++));
      y = btop + bc.height;
      lastMid = mid;
    }
    const next = i < gs.length - 1;
    if (next) {
      y += DROP;
      marks.push(...arrow(SPINE, spineTop, SPINE, y - 2, "soft", order++));
    } else if (g.branches.length) {
      marks.push({ type: "line", x1: SPINE, y1: spineTop, x2: SPINE, y2: lastMid, tone: "soft", dashed: true, order: order++ });
    }
  });
  return { width, height: Math.ceil(y + EDGE), marks };
}
