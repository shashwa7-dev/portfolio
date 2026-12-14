export type Month = { year: number; month: number };

export const MONTHS_SHORT: readonly string[] = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

/** A project's `date`, "Mon YYYY". Year-only or unknown text gives null. */
export function parseShipDate(s: string | undefined): Month | null {
  if (!s) return null;
  const m = /^([A-Za-z]{3}) (\d{4})$/.exec(s.trim());
  if (!m) return null;
  const idx = MONTHS_SHORT.indexOf(m[1]);
  if (idx < 0) return null;
  return { year: Number(m[2]), month: idx + 1 };
}

/** A `TPeriod` bound, "MM.YYYY". Throws on anything else. */
export function parsePeriodMonth(s: string): Month {
  const m = /^(\d{2})\.(\d{4})$/.exec(s);
  if (!m) throw new Error(`Bad period bound: ${s}`);
  const month = Number(m[1]);
  if (month < 1 || month > 12) throw new Error(`Bad period month: ${s}`);
  return { year: Number(m[2]), month };
}

export function monthIndex(m: Month, startYear: number): number {
  return (m.year - startYear) * 12 + (m.month - 1);
}

export function formatMonth(m: Month): string {
  return `${MONTHS_SHORT[m.month - 1]} ${m.year}`;
}

export function compareMonths(a: Month, b: Month): number {
  return a.year * 12 + a.month - (b.year * 12 + b.month);
}

/** The calendar month of `date` in `timeZone`. */
export function monthOf(date: Date, timeZone: string): Month {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    year: "numeric",
    month: "numeric",
  }).formatToParts(date);
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  return { year: get("year"), month: get("month") };
}
