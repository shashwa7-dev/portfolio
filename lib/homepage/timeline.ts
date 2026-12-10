import type { TOrganization } from "@/lib/workData";
import type { TSideProject } from "@/lib/projectsData";
import {
  type Month,
  compareMonths,
  formatMonth,
  monthIndex,
  monthOf,
  parsePeriodMonth,
  parseShipDate,
} from "./months";
import { yearGlyphCells } from "./glyphs";

export const ROWS = 8;
export const SIDE_ROWS = [4, 3] as const;
export const WORK_ROW = 5;
export const SPAN_ROW = 7;

export type Spot = "reach" | "ship" | "years";
export type DotKind = "work" | "side" | "span" | "now";
export type TimelineDot = {
  col: number;
  row: number;
  kind: DotKind;
  spot: Spot[];
  title: string;
  detail: string;
};
export type Ship = { month: Month; title: string; where: string };
export type Timeline = {
  startYear: number;
  endYear: number;
  months: number;
  nowCol: number;
  dots: TimelineDot[];
  glyphs: { col: number; row: number }[];
  ships: Ship[];
  datedWorkShips: number;
  undatedShips: { org: string; count: number; year: number }[];
};

type RawShip = { month: Month; title: string; where: string; reach: boolean };

const union = (a: Spot[], b: Spot[]): Spot[] => [...a, ...b.filter((s) => !a.includes(s))];

export function buildTimeline(input: {
  organizations: TOrganization[];
  sideProjects: TSideProject[];
  now: Date;
  timeZone: string;
  reachSlug: string;
}): Timeline {
  const { organizations, sideProjects, now, timeZone, reachSlug } = input;
  const nowMonth = monthOf(now, timeZone);
  const notFuture = (m: Month) => compareMonths(m, nowMonth) <= 0;

  const work: RawShip[] = [];
  for (const org of organizations) {
    for (const p of org.projects) {
      const month = parseShipDate(p.date);
      if (month && notFuture(month)) {
        work.push({ month, title: p.title, where: org.name, reach: p.slug === reachSlug });
      }
    }
  }
  const side: RawShip[] = [];
  for (const p of sideProjects) {
    const month = parseShipDate(p.date);
    if (month && notFuture(month)) {
      side.push({ month, title: p.title, where: "Side project", reach: false });
    }
  }

  const periods = organizations.map((o) => ({
    org: o,
    start: parsePeriodMonth(o.period.start),
    end: o.period.end ? parsePeriodMonth(o.period.end) : null,
  }));

  const years = [
    nowMonth.year,
    ...periods.flatMap((p) => [p.start.year, ...(p.end ? [p.end.year] : [])]),
    ...work.map((s) => s.month.year),
    ...side.map((s) => s.month.year),
  ];
  const startYear = Math.min(
    ...periods.map((p) => p.start.year),
    ...work.map((s) => s.month.year),
    ...side.map((s) => s.month.year),
  );
  const endYear = Math.max(...years);
  const months = (endYear - startYear + 1) * 12;
  const col = (m: Month) => monthIndex(m, startYear);
  const nowCol = col(nowMonth);

  const dots: TimelineDot[] = [];

  const place = (list: RawShip[], kind: "work" | "side", rows: readonly number[]) => {
    const byRow = new Map<string, TimelineDot>();
    const sorted = [...list].sort((a, b) => compareMonths(a.month, b.month));
    const counts = new Map<number, number>();
    for (const s of sorted) {
      const c = col(s.month);
      const n = counts.get(c) ?? 0;
      counts.set(c, n + 1);
      const row = rows[Math.min(n, rows.length - 1)];
      const spot: Spot[] = kind === "work" ? (s.reach ? ["ship", "reach"] : ["ship"]) : [];
      const key = `${c}:${row}`;
      const hit = byRow.get(key);
      if (hit) {
        hit.title = `${hit.title} and ${s.title}`;
        hit.spot = union(hit.spot, spot);
      } else {
        const d: TimelineDot = {
          col: c,
          row,
          kind,
          spot,
          title: s.title,
          detail: `${formatMonth(s.month)} · ${s.where}`,
        };
        byRow.set(key, d);
        dots.push(d);
      }
    }
  };
  place(work, "work", [WORK_ROW]);
  place(side, "side", SIDE_ROWS);

  // Where I was: one dot per month per org span, shared months merged.
  const spanAt = new Map<number, { names: string[]; spot: Spot[]; month: Month }>();
  for (const p of periods) {
    const end = p.end && !notFuture(p.end) ? nowMonth : (p.end ?? nowMonth);
    const hasUndated = p.org.projects.length === 0 && (p.org.products?.length ?? 0) > 0;
    for (let c = col(p.start); c <= col(end); c++) {
      const month = { year: startYear + Math.floor(c / 12), month: (c % 12) + 1 };
      const cur = spanAt.get(c) ?? { names: [], spot: ["years"] as Spot[], month };
      cur.names.push(p.org.name);
      if (hasUndated) cur.spot = union(cur.spot, ["ship"]);
      spanAt.set(c, cur);
    }
  }
  for (const [c, v] of spanAt) {
    if (c === nowCol) continue;
    dots.push({
      col: c,
      row: SPAN_ROW,
      kind: "span",
      spot: v.spot,
      title: v.names.join(" and "),
      detail: formatMonth(v.month),
    });
  }
  const here = spanAt.get(nowCol);
  dots.push({
    col: nowCol,
    row: SPAN_ROW,
    kind: "now",
    spot: ["years"],
    title: "Now",
    detail: `${formatMonth(nowMonth)}${here ? ` · ${here.names.join(" and ")}` : ""}`,
  });

  const ships: Ship[] = [...work]
    .sort((a, b) => compareMonths(a.month, b.month))
    .map(({ month, title, where }) => ({ month, title, where }));

  const undatedShips = periods
    .filter((p) => p.org.projects.length === 0 && (p.org.products?.length ?? 0) > 0)
    .map((p) => ({
      org: p.org.name,
      count: p.org.products!.length,
      year: p.start.year,
    }));

  return {
    startYear,
    endYear,
    months,
    nowCol,
    dots,
    glyphs: yearGlyphCells(startYear, endYear),
    ships,
    datedWorkShips: work.length,
    undatedShips,
  };
}
