import type { CSSProperties } from "react";
import { HEAD, type Layout, type Mark, type Variant } from "@/lib/blog/figures/marks";
import { DRAW_STEPS_MAX } from "@/lib/blog/figures/drawIn";

/** Half the arrowhead's width. */
const HEAD_HALF = 3.5;

/** Two decimals is finer than a pixel and keeps the markup short. */
const r = (n: number) => Math.round(n * 100) / 100;

function step(order: number): CSSProperties {
  return { "--i": Math.min(order, DRAW_STEPS_MAX) } as CSSProperties;
}

function renderMark(mark: Mark, i: number) {
  switch (mark.type) {
    case "line": {
      // A solid line strokes on; a dashed one already has a dash pattern, so it fades.
      const draws = !mark.dashed;
      return (
        <line
          key={i}
          x1={r(mark.x1)}
          y1={r(mark.y1)}
          x2={r(mark.x2)}
          y2={r(mark.y2)}
          pathLength={draws ? 1 : undefined}
          className={`fig-${mark.tone} ${draws ? "fig-draw" : "fig-dash fig-fade"}`}
          style={step(mark.order)}
        />
      );
    }
    case "head":
      return (
        <path
          key={i}
          d={`M0 0 L${-HEAD} ${-HEAD_HALF} L${-HEAD} ${HEAD_HALF} Z`}
          transform={`translate(${r(mark.x)} ${r(mark.y)}) rotate(${r(mark.angle)})`}
          className={`fig-${mark.tone} fig-fade`}
          style={step(mark.order)}
        />
      );
    case "rect":
      return (
        <rect
          key={i}
          x={r(mark.x)}
          y={r(mark.y)}
          width={r(mark.w)}
          height={r(mark.h)}
          rx={mark.fill === "box" || mark.fill === "accentBox" ? 6 : 2}
          className={`fig-${mark.fill} fig-fade`}
          style={step(mark.order)}
        />
      );
    case "text":
      return (
        <text
          key={i}
          x={r(mark.x)}
          y={r(mark.y)}
          fontSize={mark.size}
          textAnchor={mark.anchor}
          className={`fig-${mark.tone} fig-fade`}
          style={step(mark.order)}
        >
          {mark.text}
        </text>
      );
  }
}

/**
 * One layout as an SVG. A figure draws two, one per variant, and CSS shows
 * the one that fits: wide from `sm`, narrow below it.
 */
export default function FigureSvg({ layout, title, variant }: { layout: Layout; title: string; variant: Variant }) {
  return (
    <svg
      viewBox={`0 0 ${layout.width} ${layout.height}`}
      role="img"
      aria-label={title}
      className={variant === "wide" ? "fig-svg fig-wide hidden sm:block" : "fig-svg fig-narrow sm:hidden"}
    >
      <title>{title}</title>
      {layout.marks.map(renderMark)}
    </svg>
  );
}
