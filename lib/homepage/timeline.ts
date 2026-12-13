import { partnerImages } from "../clients";
import type { TOrganization } from "../workData";
import type { TSideProject } from "../projectsData";
import {
  compareMonths,
  monthOf,
  parsePeriodMonth,
  parseShipDate,
  type Month,
} from "./months";

export type Entry = {
  title: string;
  where: string;
  kind: "work" | "side";
  logos: string[];
  start?: boolean;
};
export type CalendarYear = { year: number; orgs: string[]; months: Entry[][] };
export type Timeline = ReturnType<typeof buildTimeline>;

export function buildTimeline({
  organizations,
  sideProjects,
  now,
  timeZone,
}: {
  organizations: TOrganization[];
  sideProjects: TSideProject[];
  now: Date;
  timeZone: string;
}) {
  const today = monthOf(now, timeZone);
  const periods = organizations
    .map((org) => ({
      org,
      start: parsePeriodMonth(org.period.start),
      end: org.period.end ? parsePeriodMonth(org.period.end) : today,
    }))
    .filter((p) => compareMonths(p.start, today) <= 0);
  const dated: { month: Month; entry: Entry }[] = [];
  const undatedShips: {
    org: string;
    year: number;
    names: string[];
    count: number;
  }[] = [];
  function add(month: Month, entry: Entry) {
    if (compareMonths(month, today) <= 0) dated.push({ month, entry });
  }
  for (const { org, start } of periods) {
    const where = org.name;
    if (org.slug === "shopos")
      add(start, {
        title: where,
        where,
        kind: "work",
        logos: [where],
        start: true,
      });
    const names: string[] = [];
    for (const p of org.projects) {
      const month = parseShipDate(p.date);
      if (month)
        add(month, {
          title: p.title,
          where,
          kind: "work",
          logos: partnerImages(p.partners).map((l) => l.name),
        });
      else names.push(p.title);
    }
    for (const p of org.products ?? []) {
      const month = parseShipDate(p.date);
      if (month)
        add(month, { title: p.name, where, kind: "work", logos: [p.name] });
      else names.push(p.name === where ? "the " + where + " app" : p.name);
    }
    if (names.length)
      undatedShips.push({
        org: where,
        year: start.year,
        names,
        count: names.length,
      });
  }
  const undatedSide: string[] = [];
  for (const p of sideProjects) {
    const month = parseShipDate(p.date);
    if (month)
      add(month, {
        title: p.title,
        where: "Side project",
        kind: "side",
        logos: p.icon ? [p.title] : [],
      });
    else if (!p.date || !/^\d{4}$/.test(p.date) || Number(p.date) <= today.year)
      undatedSide.push(p.title);
  }
  const startYear = Math.min(
    today.year,
    ...periods.map((p) => p.start.year),
    ...dated.map((d) => d.month.year)
  );
  const years: CalendarYear[] = Array.from(
    { length: today.year - startYear + 1 },
    (_, i) => {
      const year = startYear + i;
      return {
        year,
        orgs: periods
          .filter((p) => p.start.year <= year && p.end.year >= year)
          .map((p) => p.org.name)
          .reverse(),
        months: Array.from({ length: 12 }, () => []),
      };
    }
  );
  for (const { month, entry } of dated) {
    const group = years[month.year - startYear].months[month.month - 1];
    if (entry.start) group.unshift(entry);
    else group.push(entry);
  }
  return {
    years,
    undatedShips,
    undatedSide,
    datedWorkShips: dated.filter(
      (d) => d.entry.kind === "work" && !d.entry.start
    ).length,
  };
}

export function scrollState(top: number, height: number, total: number) {
  return {
    overflow: total > height + 1,
    first: top < 1,
    last: top + height >= total - 1,
  };
}

/** Each logo opens the dated milestones it represents, in calendar order. */
export function groupMilestones(months: Entry[][]) {
  const groups = new Map<string, { month: number; title: string }[]>();
  months.forEach((entries, month) => {
    for (const entry of entries) {
      const names = entry.logos.length ? entry.logos : [entry.kind === "side" ? "side" : entry.where];
      for (const logo of names) {
        const name = logo.toLowerCase();
        const items = groups.get(name) ?? [];
        items.push({ month, title: entry.start ? "Joined " + entry.title : entry.title });
        groups.set(name, items);
      }
    }
  });
  return Array.from(groups, ([name, items]) => ({ name, items }));
}
