"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { HERO, INK_REF, fitMark, type Ink } from "@/lib/homepage/grid";

/**
 * "offcod8." in DM Sans 600 at -0.045em, its ink at `INK_REF` px (canvas
 * actualBoundingBoxLeft / Right), measured from the DM Sans variable font's
 * outlines at wght 600 (722 at opsz 14, 718 at opsz 24: 720 sits within 0.5%
 * of both). The first paint fits from these and nothing re-fits after the
 * font loads, so they must be right: under `npm run dev` the client logs the
 * browser's own measure to compare.
 */
export const WORDMARK_INK: Ink = { left: -10, right: 730 };
/** "/ creatives" in DM Sans italic 400 at 100px: its advance width, measured the same way. */
export const TAG_WIDTH_AT_100 = 497.5;

/** Mirrors `tracking-wordmark` in tailwind.config.ts. */
const TRACKING = -0.045;
/** The baseline sits this much of the size above the bottom of the box. */
const DROP = 0.02;
/** Room above the baseline for the ascenders, as a share of the size. */
const ASCENT = 0.8;

type Metrics = { ink: Ink; tagWidth: number };
/**
 * The row both SVGs share, in px: `box` is their width (1 unit is 1 px at
 * that width; they scale with it at any other), and the mark is fitted
 * between `from` and `to`, `gap` apart at least, at most `maxSize` px.
 */
type Box = { box: number; from: number; to: number; gap: number; maxSize: number };

const METRICS: Metrics = { ink: WORDMARK_INK, tagWidth: TAG_WIDTH_AT_100 };
/** Where the cell is the desktop grid's; below it, the phone's (app/globals.css). */
const DESKTOP = "(width >= 1024px)";
const r2 = (n: number) => Math.round(n * 100) / 100;

/**
 * The first render's box, on the server and the client alike: the desktop
 * wordmark cell of a 1440 x 900 screen (L1 to the edge, the first row less
 * its pads, --s-4 between). Before the cell is measured the SVGs scale from
 * it with the cell's width.
 */
const REF_BOX: Box = (() => {
  const w = 1440;
  const pad = HERO.pad * w;
  const cell = (1 - HERO.spine) * w;
  const content = HERO.rows.mark * 900 - 2 * pad;
  return { box: cell, from: pad, to: cell - pad, gap: 32, maxSize: content / (ASCENT + DROP) };
})();

/**
 * The box from the cell itself. From 1024px the SVGs' row spans the cell's
 * padding box (it has no side border), so the mark runs from the spine plus
 * --pad to the right margin, capped by the cell's content height. Below
 * 1024px the row is the cell's content box and its height follows the mark.
 */
function cellBox(cell: HTMLElement, desktop: boolean): Box {
  const cs = getComputedStyle(cell);
  const px = (v: string) => parseFloat(v) || 0;
  const [left, right] = [px(cs.paddingLeft), px(cs.paddingRight)];
  const gap = px(cs.columnGap);
  if (!desktop) {
    const box = cell.clientWidth - left - right;
    return { box, from: 0, to: box, gap, maxSize: Infinity };
  }
  const box = cell.clientWidth;
  const height = cell.clientHeight - px(cs.paddingTop) - px(cs.paddingBottom);
  return { box, from: left, to: box - right, gap, maxSize: height / (ASCENT + DROP) };
}

/**
 * The phone row's width over the wordmark's height when the mark fills it,
 * leaving out the gap: a touch taller than the mark will be, whatever the
 * width, so CSS can hold the row's height before the cell is measured, and
 * the mark sits on its foot after.
 */
const markRatio = (m: Metrics) =>
  r2(((m.ink.left + m.ink.right) / INK_REF + (m.tagWidth * HERO.tagRatio) / 100) / (ASCENT + DROP));

/** Both SVGs' geometry, in px of the row. They share a drop, so one baseline. */
function layout(m: Metrics, b: Box) {
  const { word, tag } = fitMark({ ink: m.ink, tagWidthAt100: m.tagWidth }, b);
  const drop = DROP * word.size;
  const wordH = ASCENT * word.size + drop;
  const tagH = ASCENT * tag.size + drop;
  return {
    box: r2(b.box),
    word: { h: r2(wordH), x: r2(word.x), y: r2(wordH - drop), size: r2(word.size) },
    tag: { h: r2(tagH), x: r2(tag.x), y: r2(tagH - drop), size: tag.size, weight: tag.weight },
  };
}

const sameBox = (a: Box | null, b: Box) =>
  !!a && (["box", "from", "to", "gap", "maxSize"] as const).every((k) => r2(a[k]) === r2(b[k]));

function measure(): Metrics | null {
  const ctx = document.createElement("canvas").getContext("2d");
  if (!ctx) return null;
  const spacing = "letterSpacing" in ctx;
  ctx.font = `600 ${INK_REF}px "DM Sans"`;
  if (spacing) ctx.letterSpacing = `${TRACKING * INK_REF}px`;
  const word = ctx.measureText("offcod8.");
  // Without canvas letter-spacing, take the seven gaps before the last glyph off by hand.
  const right = word.actualBoundingBoxRight + (spacing ? 0 : 7 * TRACKING * INK_REF);
  ctx.font = `italic 400 100px "DM Sans"`;
  if (spacing) ctx.letterSpacing = "0px";
  return {
    ink: { left: word.actualBoundingBoxLeft, right },
    tagWidth: ctx.measureText("/ creatives").width,
  };
}

const drift = (a: number, b: number) => Math.abs(a / b - 1) > 0.005;

/**
 * The wordmark and "/ creatives" in one cell, the first row right of the
 * spine, on one baseline at its foot: the wordmark's ink (not its box) from
 * the spine plus --pad, the tag ending on the right margin, at least --s-4
 * between, the tag `HERO.tagRatio` of the wordmark (fitMark in
 * lib/homepage/grid.ts). The size is also capped by the row's height, so on
 * a wide, short screen the gap widens instead. Everything is measured from
 * the cell (a ResizeObserver on it), never the viewport. The first render,
 * on the server and the client alike, uses the estimates above at
 * `REF_BOX`, scaled with the cell's width; the gap is fixed px and the
 * height cap does not scale, so away from 1440 x 900 the mark settles once
 * when the cell is measured (by a few px; on a short screen, where the cap
 * wins, by more). The font's arrival never re-fits it: a late re-fit with
 * wider measured ink is what shrank the mark on load. Below 1024px the same rule
 * runs between the cell's content edges, with no height cap.
 * Decorative: the page's h1 carries the name.
 */
export default function Wordmark() {
  const ref = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState<Box | null>(null);

  // Development only: once the font is in, compare the browser's measure
  // with the constants above and say so if they drifted past 0.5%.
  useEffect(() => {
    if (process.env.NODE_ENV !== "development") return;
    let live = true;
    document.fonts.ready
      .then(() =>
        Promise.all([
          document.fonts.load(`600 ${INK_REF}px "DM Sans"`, "offcod8."),
          document.fonts.load(`italic 400 100px "DM Sans"`, "/ creatives"),
        ]),
      )
      .then(() => {
        if (!live) return;
        const m = measure();
        if (!m) return;
        const off =
          drift(m.ink.left + m.ink.right, WORDMARK_INK.left + WORDMARK_INK.right) || drift(m.tagWidth, TAG_WIDTH_AT_100);
        console.info(
          `[Wordmark] measured: WORDMARK_INK = { left: ${r2(m.ink.left)}, right: ${r2(m.ink.right)} }, TAG_WIDTH_AT_100 = ${r2(m.tagWidth)}${off ? " (off by more than 0.5%: paste these in)" : ""}`,
        );
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, []);

  // The cell's size is set by the grid (desktop) or by its width (phones,
  // where the row's height follows the viewBox, which only follows the
  // width), so reading it here cannot loop.
  useEffect(() => {
    const cell = ref.current;
    if (!cell) return;
    const desktop = matchMedia(DESKTOP);
    const ro = new ResizeObserver(() => {
      const next = cellBox(cell, desktop.matches);
      setBox((prev) => (sameBox(prev, next) ? prev : next));
    });
    ro.observe(cell);
    return () => ro.disconnect();
  }, []);

  const g = layout(METRICS, box ?? REF_BOX);
  return (
    <div
      ref={ref}
      data-cell="wordmark"
      className="home-cell"
      style={{ "--mark-ratio": markRatio(METRICS) } as CSSProperties}
    >
      <div className="home-mark-row">
        {/* xMinYMax: on a phone the row's held height can be a touch taller
            than the mark, which then sits on its foot. */}
        <svg
          aria-hidden
          viewBox={`0 0 ${g.box} ${g.word.h}`}
          preserveAspectRatio="xMinYMax meet"
          className="home-mark"
        >
          <text x={g.word.x} y={g.word.y} fontSize={g.word.size} fontWeight={600} className="fill-foreground tracking-wordmark">
            offcod8<tspan className="fill-signal">.</tspan>
          </text>
        </svg>
        <svg aria-hidden viewBox={`0 0 ${g.box} ${g.tag.h}`} className="home-mark home-mark-tag">
          <text
            x={g.tag.x}
            y={g.tag.y}
            fontSize={g.tag.size}
            fontWeight={g.tag.weight}
            fontStyle="italic"
            className="fill-muted-foreground"
          >
            / creatives
          </text>
        </svg>
      </div>
    </div>
  );
}
