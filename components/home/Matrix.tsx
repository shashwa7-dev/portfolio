import { useId, type CSSProperties } from "react";
import { compareMonths, formatMonth, type Month } from "@/lib/homepage/months";
import { ROWS, type Timeline } from "@/lib/homepage/timeline";
import { organizations } from "@/lib/workData";

/**
 * The dot-matrix timeline, in the hero's timeline cell under the stats: one
 * column a month from January of the first year to December of this one,
 * ROWS rows, the years spelled in dots and every ship and month employed
 * lit over them (data from lib/homepage/timeline.ts). A uniformly scaled
 * SVG, 12 units a cell, drawn at --mx-pitch a cell (a month a cell across
 * its cell's width, but never taller than its row: matrixPitch in
 * lib/homepage/grid.ts), so it needs no layout JavaScript; the boot, the
 * "now" pulse and every spotlight are CSS ("Homepage stats and timeline" in
 * app/globals.css). Its key and the 1M+ leader sit in the same container, so
 * they share the pitch. Below 1024px the pitch is fixed instead (9px a month
 * at the phone scale) and the matrix scrolls sideways in its own box, the
 * key above it. Server-rendered only: the hero's client island reads the
 * `.lit` circles' data attributes for its tooltip, sets `data-focus` on
 * `[data-hero]`, and runs the phone scroller.
 */

/** Units per cell; a circle sits at the centre of its cell. */
const CELL = 12;
const R_LIT = 2.64;
const R_SPAN = 2.11;
const R_GLYPH = 2.3;
const R_OFF = 1.32;

const at = (n: number) => CELL * n + CELL / 2;
const radius = (kind: string) => (kind === "span" ? R_SPAN : R_LIT);
const monthAt = (t: Timeline, col: number): Month => ({
  year: t.startYear + Math.floor(col / 12),
  month: (col % 12) + 1,
});

const list = new Intl.ListFormat("en-GB", { type: "conjunction" });

/** "Sloosh, Spacelab and the ShopOS app": a product named like its org is that org's app. */
function productNames(org: string): string {
  const products = organizations.find((o) => o.name === org)?.products ?? [];
  return list.format(products.map((p) => (p.name === org ? `the ${p.name} app` : p.name)));
}

/** Every dated ship, work and side project, in month order, then the undated ones. */
function ShippedList({ t }: { t: Timeline }) {
  const dated = [
    ...t.ships.map((s) => ({ month: s.month, text: `${s.title} (${s.where})` })),
    ...t.dots
      .filter((d) => d.kind === "side")
      .map((d) => ({ month: monthAt(t, d.col), text: `${d.title} (side project)` })),
  ].sort((a, b) => compareMonths(a.month, b.month));
  return (
    <div className="sr-only">
      <h2>Shipped, {formatMonth({ year: t.startYear, month: 1 })} to now</h2>
      <ul>
        {dated.map((s, i) => (
          <li key={i}>
            {formatMonth(s.month)}: {s.text}
          </li>
        ))}
        {t.undatedShips.map((u) => (
          <li key={u.org}>
            {u.year} at {u.org}: {productNames(u.org)}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Matrix({ timeline: t }: { timeline: Timeline }) {
  const reach = t.dots.find((d) => d.spot.includes("reach"));
  // Unique per matrix (useId works in server components), kept to URL-safe characters.
  const offId = `matrix-off${useId().replace(/[^\w-]/g, "")}`;
  return (
    <div className="matrix-area" style={{ "--months": t.months } as CSSProperties}>
      {/* The 1M+ leader: from just under the timeline cell's top to just
          above its evidence dot, placed in cells of the matrix's own pitch. */}
      {reach && (
        <span
          aria-hidden
          className="matrix-leader"
          style={
            {
              "--leader-x": reach.col + 0.5,
              "--leader-bottom": ROWS - reach.row - 0.5 + R_LIT / CELL,
            } as CSSProperties
          }
        />
      )}
      {/* Below 1024px this is the timeline's own sideways scroller: the
          hero's island makes it focusable under this name there. */}
      <div
        className="matrix"
        data-scroll-label={`Timeline, ${formatMonth({ year: t.startYear, month: 1 })} to now. Scroll sideways.`}
      >
        <svg aria-hidden viewBox={`0 0 ${CELL * t.months} ${CELL * ROWS}`} className="matrix-svg">
          <defs>
            <pattern id={offId} width={CELL} height={CELL} patternUnits="userSpaceOnUse">
              <circle className="matrix-off" cx={at(0)} cy={at(0)} r={R_OFF} />
            </pattern>
          </defs>
          {/* An unlit dot in every cell, as one tiled rect. */}
          <rect width={CELL * t.months} height={CELL * ROWS} fill={`url(#${offId})`} />
          {t.glyphs.map((g) => (
            <circle key={`${g.col}:${g.row}`} className="yr" cx={at(g.col)} cy={at(g.row)} r={R_GLYPH} />
          ))}
          {t.dots.map((d) => (
            <circle
              key={`${d.col}:${d.row}`}
              className="lit"
              cx={at(d.col)}
              cy={at(d.row)}
              r={radius(d.kind)}
              data-kind={d.kind}
              data-spot={d.spot.join(" ")}
              data-title={d.title}
              data-detail={d.detail}
              style={{ "--col": d.col } as CSSProperties}
            />
          ))}
        </svg>
      </div>
      <MatrixKey startYear={t.startYear} />
      <ShippedList t={t} />
    </div>
  );
}

const KEY = [
  { kind: "work", label: "Work" },
  { kind: "side", label: "Side project" },
  { kind: "span", label: "Where I was" },
] as const;

/**
 * The matrix's key, set as the timeline's own head: the span as a Doto title
 * ("2022 to now", as the label cells below set theirs), then each kind of
 * dot in words, led by one matrix cell at the matrix's own
 * pitch (at least 12px). Inside the matrix's container, so it shares that
 * pitch; from 1024px CSS places it in the key cell left of the spine, its
 * bottom on the timeline's bottom and its whole height inside the
 * backdrop's clear foot (the title shrinks to fit), and below 1024px above
 * the matrix. Hidden from screen readers with the matrix it explains; the
 * list under the matrix carries the same facts.
 */
function MatrixKey({ startYear }: { startYear: number }) {
  return (
    <p aria-hidden className="matrix-key">
      <span className="matrix-key-title font-dot text-foreground">{startYear} to now</span>
      <span className="matrix-key-items text-ui">
        {KEY.map((k) => (
          <span key={k.kind} data-key={k.kind}>
            <svg aria-hidden viewBox={`0 0 ${CELL} ${CELL}`} width={CELL} height={CELL}>
              <circle cx={at(0)} cy={at(0)} r={radius(k.kind)} />
            </svg>
            {k.label}
          </span>
        ))}
      </span>
    </p>
  );
}
