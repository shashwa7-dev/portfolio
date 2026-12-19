import { CANVAS, TEXT, arrow, linesHeight, textLines, textWidth, wrap, type Layout, type Mark, type Variant } from "./marks";
import { atMostOneAccent, flag, optionalText, plural, text } from "./parse";

export type SeqItem =
  | { kind: "message"; from: string; to: string; label: string; note?: string; dashed: boolean; accent: boolean }
  | { kind: "work"; on: string; label: string; note?: string; accent: boolean };

export type SeqData = { actors: string[]; items: SeqItem[] };

/** `maxActorName` keeps four names apart across the wide canvas (their lanes are 165 units apart). */
export const SEQ_LIMITS = { minActors: 2, maxActors: 4, maxItems: 14, maxActorName: 16 } as const;

export function parseSequence(
  title: string,
  actorList: unknown,
  raw: { part: string; props: Record<string, unknown> }[]
): SeqData {
  const where = `Sequence "${title}"`;
  if (typeof actorList !== "string") throw new Error(`${where}: actors="A, B" is required`);
  const actors = actorList.split(",").map((a) => a.trim()).filter(Boolean);
  if (actors.length < SEQ_LIMITS.minActors || actors.length > SEQ_LIMITS.maxActors) {
    throw new Error(`${where}: needs ${SEQ_LIMITS.minActors} to ${SEQ_LIMITS.maxActors} actors, has ${actors.length}`);
  }
  if (new Set(actors.map((a) => a.toLowerCase())).size !== actors.length) throw new Error(`${where}: an actor is named twice`);
  const long = actors.find((a) => a.length > SEQ_LIMITS.maxActorName);
  if (long) throw new Error(`${where}: actor "${long}" is longer than ${SEQ_LIMITS.maxActorName} characters`);
  if (raw.length === 0 || raw.length > SEQ_LIMITS.maxItems) {
    throw new Error(`${where}: needs 1 to ${SEQ_LIMITS.maxItems} messages and steps, has ${raw.length}`);
  }
  const actor = (props: Record<string, unknown>, key: string, at: string) => {
    const name = text(props, key, at);
    if (!actors.includes(name)) throw new Error(`${at}: ${key}="${name}" is not one of the actors (${actors.join(", ")})`);
    return name;
  };
  const items = raw.map(({ part, props }, i): SeqItem => {
    const at = `${where}, <${part}> ${i + 1}`;
    if (part === "Work") {
      return { kind: "work", on: actor(props, "on", at), label: text(props, "label", at), note: optionalText(props, "note", at), accent: flag(props, "accent") };
    }
    const from = actor(props, "from", at);
    const to = actor(props, "to", at);
    if (from === to) throw new Error(`${at}: a message goes between two actors (use <Work> for one)`);
    return { kind: "message", from, to, label: text(props, "label", at), note: optionalText(props, "note", at), dashed: flag(props, "dashed"), accent: flag(props, "accent") };
  });
  atMostOneAccent(items.map((i) => i.accent), where);
  return { actors, items };
}

const EDGE = 0.5;
const MARGIN = 48; // from the canvas edge to the outer lifelines (wide)
const TOP = 40; // the first row, under the actor names
const ROW_GAP = 18;
const LEAD_BODY = 18;
const LEAD_NOTE = 17;
const NUM = 22; // a Work number's column
const BAR = 6; // a Work's activation bar on its lifeline

/** A string centred on `x` unless that would cross an edge, then pinned to it. */
function centred(t: string, x: number, size: number, width: number): { x: number; anchor: "start" | "middle" | "end" } {
  const half = textWidth(t, size) / 2;
  if (x - half < 0) return { x: 0, anchor: "start" };
  if (x + half > width) return { x: width, anchor: "end" };
  return { x, anchor: "middle" };
}

function workNumbers(items: SeqItem[]): Map<SeqItem, number> {
  const numbers = new Map<SeqItem, number>();
  let n = 0;
  for (const item of items) if (item.kind === "work") numbers.set(item, ++n);
  return numbers;
}

export function layoutSequence(data: SeqData, variant: Variant): Layout {
  return variant === "wide" ? wide(data) : narrow(data);
}

function wide({ actors, items }: SeqData): Layout {
  const { width } = CANVAS.wide;
  const lane = actors.map((_, i) => MARGIN + (i * (width - MARGIN * 2)) / (actors.length - 1));
  const at = (name: string) => lane[actors.indexOf(name)];
  const numbers = workNumbers(items);
  const marks: Mark[] = [];
  let order = 0;

  actors.forEach((name, i) => {
    const t = name.toUpperCase();
    marks.push({ type: "text", y: TEXT.label * 0.8 + EDGE, text: t, size: TEXT.label, tone: "label", order: 0, ...centred(t, lane[i], TEXT.label, width) });
  });
  const lifelineIndex = marks.length;

  let y = TOP;
  for (const item of items) {
    const o = order++;
    if (item.kind === "message") {
      const a = at(item.from);
      const b = at(item.to);
      const mid = (a + b) / 2;
      const room = Math.abs(b - a) - 16;
      const label = wrap(item.label, room, TEXT.body);
      const note = item.note ? wrap(item.note, room, TEXT.label) : [];
      marks.push(...textLines(label, { x: mid, y: y + TEXT.body * 0.8, size: TEXT.body, tone: "ink", anchor: "middle", order: o, leading: LEAD_BODY }));
      const lineY = y + linesHeight(label.length, TEXT.body, LEAD_BODY) + 8;
      const dir = Math.sign(b - a);
      marks.push(...arrow(a, lineY, b - dir, lineY, item.accent ? "accent" : "ink", o, item.dashed));
      let bottom = lineY + 4;
      if (note.length) {
        marks.push(...textLines(note, { x: mid, y: lineY + 8 + TEXT.label * 0.8, size: TEXT.label, tone: "soft", anchor: "middle", order: o, leading: LEAD_NOTE }));
        bottom = lineY + 8 + linesHeight(note.length, TEXT.label, LEAD_NOTE);
      }
      y = bottom + ROW_GAP;
    } else {
      // A Work writes beside its own lifeline, on the side with more room
      // before the next lifeline or the edge.
      const i = actors.indexOf(item.on);
      const x = lane[i];
      const roomRight = (i < actors.length - 1 ? lane[i + 1] : width) - x - 12 - BAR;
      const roomLeft = x - (i > 0 ? lane[i - 1] : 0) - 12 - BAR;
      const right = roomRight >= roomLeft;
      const room = (right ? roomRight : roomLeft) - NUM;
      const label = wrap(item.label, room, TEXT.body);
      const note = item.note ? wrap(item.note, room, TEXT.label) : [];
      const height = linesHeight(label.length, TEXT.body, LEAD_BODY) + (note.length ? 6 + linesHeight(note.length, TEXT.label, LEAD_NOTE) : 0);
      marks.push({ type: "rect", x: x - BAR / 2, y: y - 4, w: BAR, h: height + 8, fill: item.accent ? "accentBox" : "box", order: o });
      const numX = right ? x + BAR / 2 + 8 : x - BAR / 2 - 8;
      const textX = right ? numX + NUM : numX - NUM;
      const anchor = right ? "start" : "end";
      marks.push({ type: "text", x: numX, y: y + TEXT.body * 0.8, text: String(numbers.get(item)), size: TEXT.label, tone: item.accent ? "accent" : "label", anchor, order: o });
      marks.push(...textLines(label, { x: textX, y: y + TEXT.body * 0.8, size: TEXT.body, tone: "ink", anchor, order: o, leading: LEAD_BODY }));
      if (note.length) {
        const noteTop = y + linesHeight(label.length, TEXT.body, LEAD_BODY) + 6;
        marks.push(...textLines(note, { x: textX, y: noteTop + TEXT.label * 0.8, size: TEXT.label, tone: "soft", anchor, order: o, leading: LEAD_NOTE }));
      }
      y += height + 4 + ROW_GAP;
    }
  }

  const height = Math.ceil(y - ROW_GAP + 12);
  const lifelines: Mark[] = lane.map((x) => ({ type: "line", x1: x, y1: 20, x2: x, y2: height - EDGE, tone: "faint", order: 0 }));
  marks.splice(lifelineIndex, 0, ...lifelines);
  return { width, height, marks };
}

const RAIL = 5;
const TEXT_X = 20;
const DOT = 6;
const ITEM_GAP = 16;

function narrow({ items }: SeqData): Layout {
  const { width } = CANVAS.narrow;
  const room = width - TEXT_X - EDGE;
  const numbers = workNumbers(items);
  const marks: Mark[] = [];
  const dots: { y: number; dashed: boolean }[] = [];
  let y = EDGE;

  items.forEach((item, o) => {
    const head = item.kind === "message" ? `${item.from} -> ${item.to}`.toUpperCase() : `${numbers.get(item)} · ${item.on.toUpperCase()}`;
    const headLines = wrap(head, room, TEXT.label);
    const label = wrap(item.label, room, TEXT.body);
    const note = item.note ? wrap(item.note, room, TEXT.label) : [];
    const tone = item.accent ? "accent" : "label";

    marks.push({ type: "rect", x: RAIL - DOT / 2, y: y + 2, w: DOT, h: DOT, fill: item.accent ? "accentBar" : "bar", order: o });
    dots.push({ y: y + 2, dashed: item.kind === "message" && item.dashed });
    marks.push(...textLines(headLines, { x: TEXT_X, y: y + TEXT.label * 0.8, size: TEXT.label, tone, order: o, leading: LEAD_NOTE }));
    let top = y + linesHeight(headLines.length, TEXT.label, LEAD_NOTE) + 6;
    marks.push(...textLines(label, { x: TEXT_X, y: top + TEXT.body * 0.8, size: TEXT.body, tone: "ink", order: o, leading: LEAD_BODY }));
    top += linesHeight(label.length, TEXT.body, LEAD_BODY);
    if (note.length) {
      top += 6;
      marks.push(...textLines(note, { x: TEXT_X, y: top + TEXT.label * 0.8, size: TEXT.label, tone: "soft", order: o, leading: LEAD_NOTE }));
      top += linesHeight(note.length, TEXT.label, LEAD_NOTE);
    }
    y = top + ITEM_GAP;
  });

  // The rail joins each dot to the next; it is dashed into a dashed message.
  for (let i = 1; i < dots.length; i++) {
    marks.push({ type: "line", x1: RAIL, y1: dots[i - 1].y + DOT + 3, x2: RAIL, y2: dots[i].y - 3, tone: "faint", dashed: dots[i].dashed, order: i });
  }
  return { width, height: Math.ceil(y - ITEM_GAP + EDGE * 2), marks };
}

/** The card's count: "4 messages · 6 steps" (a `Work` is a numbered step). */
export function sequenceCount(d: SeqData): string {
  const messages = d.items.filter((i) => i.kind === "message").length;
  const steps = d.items.length - messages;
  return [messages && plural(messages, "message"), steps && plural(steps, "step")].filter(Boolean).join(" · ");
}
