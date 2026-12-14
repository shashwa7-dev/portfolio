/** "10:42 IST": 24-hour time in a given zone. */
export function formatClock(date: Date, timeZone: string, tzLabel: string): string {
  const time = new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZone,
  }).format(date);
  return `${time} ${tzLabel}`;
}
