import type { Stat } from "@/lib/stats";
import type { TOrganization } from "@/lib/workData";
import { compareMonths, formatMonth, parsePeriodMonth, parseShipDate } from "./months";
import type { Timeline } from "./timeline";

/** The one line that backs a stat, built from the data so it cannot drift. */
export function statEvidence(stat: Stat, t: Timeline, organizations: TOrganization[]): string {
  const ev = stat.evidence;
  if (!ev) throw new Error(`Stat ${stat.n} has no evidence`);
  if (ev.kind === "project") {
    const project = organizations
      .find((o) => o.slug === ev.org)
      ?.projects.find((p) => p.slug === ev.slug);
    if (!project) throw new Error(`No project ${ev.org}/${ev.slug} for stat ${stat.n}`);
    const month = parseShipDate(project.date);
    if (!month) throw new Error(`Project ${ev.slug} has no month`);
    return `${project.title}, ${formatMonth(month)}`;
  }
  if (ev.kind === "ships") {
    const rest = t.undatedShips.map((u) => `${u.count} at ${u.org} in ${u.year}`);
    return [`${t.datedWorkShips} dated here`, ...rest].join(", ");
  }
  const starts = organizations.map((o) => parsePeriodMonth(o.period.start));
  const earliest = starts.reduce((a, b) => (compareMonths(a, b) <= 0 ? a : b));
  return `${formatMonth(earliest)} to now`;
}
