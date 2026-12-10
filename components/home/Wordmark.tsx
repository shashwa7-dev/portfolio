"use client";

import { useEffect, useRef, useState } from "react";
import { HERO, fitInk, fitTag, type Ink } from "@/lib/homepage/grid";

/**
 * "offcod8." in DM Sans 600 at -0.045em, its ink at `INK_REF` px (canvas
 * actualBoundingBoxLeft / Right). An estimate: the client re-measures it once
 * the font is in, and under `npm run dev` logs the real values to paste here.
 */
export const WORDMARK_INK: Ink = { left: -12, right: 718 };
/** "/ creatives" in DM Sans italic 400 at 100px: its advance width. Same deal. */
export const TAG_WIDTH_AT_100 = 495;

const INK_REF = 200;
/** The width the first render is laid out at; the SVGs scale from it. */
const REF_WIDTH = 1440;
/** Mirrors `tracking-wordmark` in tailwind.config.ts. */
const TRACKING = -0.045;
/** The baseline sits this much of the size above the line. */
const DROP = 0.02;
/** Room above the baseline for the ascenders, as a share of the size. */
const ASCENT = 0.8;

type Metrics = { ink: Ink; tagWidth: number };

const ESTIMATE: Metrics = { ink: WORDMARK_INK, tagWidth: TAG_WIDTH_AT_100 };
const r2 = (n: number) => Math.round(n * 100) / 100;

/**
 * Both cells' geometry at a hero width, in px. Each SVG's box is its cell's
 * padding box (the cell's right border is the line), so 1 unit is 1 px at
 * that width and scales with the cell at any other.
 */
function layout(m: Metrics, width: number) {
  const [l1, l2, l3] = HERO.cols.map((f) => f * width);
  const pad = HERO.pad * width;
  const word = fitInk(m.ink, INK_REF, pad, l2 - l1 - pad);
  const tag = fitTag(word.size, m.tagWidth, pad, l3 - l2 - pad);
  const drop = DROP * word.size;
  const wordH = ASCENT * word.size + drop;
  const tagH = ASCENT * tag.size + drop;
  return {
    word: { box: r2(l2 - l1 - 1), h: r2(wordH), x: r2(word.x), y: r2(wordH - drop), size: r2(word.size) },
    tag: { box: r2(l3 - l2 - 1), h: r2(tagH), x: r2(pad), y: r2(tagH - drop), size: tag.size, weight: tag.weight },
  };
}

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

let logged = false;

/**
 * The wordmark and "/ creatives", sitting on the grid's `base` line in their
 * two cells (L1 to L2, L2 to L3). The wordmark's ink, not its box, spans its
 * cell between the gutters; the tag is a third of it at most and must fit
 * its own cell. The first render, on the server and the client alike, uses
 * the estimates above, so nothing jumps; once the font is in, the ink is
 * measured and the layout redone only if it moved by more than 0.5%.
 * Decorative: the page's h1 carries the name.
 */
export default function Wordmark() {
  const ref = useRef<HTMLDivElement>(null);
  const [metrics, setMetrics] = useState<Metrics>(ESTIMATE);
  const [width, setWidth] = useState<number | null>(null);

  useEffect(() => {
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
        if (process.env.NODE_ENV === "development" && !logged) {
          logged = true;
          console.info(
            `[Wordmark] measured: WORDMARK_INK = { left: ${r2(m.ink.left)}, right: ${r2(m.ink.right)} }, TAG_WIDTH_AT_100 = ${r2(m.tagWidth)}`,
          );
        }
        setMetrics((prev) =>
          drift(m.ink.left + m.ink.right, prev.ink.left + prev.ink.right) || drift(m.tagWidth, prev.tagWidth)
            ? m
            : prev,
        );
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, []);

  // The SVGs scale with their cells on their own; the hero's real width only
  // matters for the tag, whose weight turns on its size in px.
  useEffect(() => {
    const hero = ref.current?.closest("[data-hero]");
    if (!hero) return;
    const ro = new ResizeObserver(([entry]) => setWidth(Math.round(entry.contentRect.width)));
    ro.observe(hero);
    return () => ro.disconnect();
  }, []);

  const g = layout(metrics, width ?? REF_WIDTH);
  return (
    <>
      <div ref={ref} data-cell="wordmark" className="home-cell">
        <svg aria-hidden viewBox={`0 0 ${g.word.box} ${g.word.h}`} className="home-mark">
          <text x={g.word.x} y={g.word.y} fontSize={g.word.size} fontWeight={600} className="fill-foreground tracking-wordmark">
            offcod8<tspan className="fill-signal">.</tspan>
          </text>
        </svg>
      </div>
      <div data-cell="tag" className="home-cell">
        <svg aria-hidden viewBox={`0 0 ${g.tag.box} ${g.tag.h}`} className="home-mark">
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
    </>
  );
}
