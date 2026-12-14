import { expect, it } from "vitest";
import { formatClock } from "./clock";

it("formats 24-hour time with the zone label", () => {
  expect(formatClock(new Date("2026-12-10T05:12:00Z"), "Asia/Kolkata", "IST")).toBe("10:42 IST");
});

it("prints midnight as 00:00, never 24:00", () => {
  expect(formatClock(new Date("2026-12-10T18:30:00Z"), "Asia/Kolkata", "IST")).toBe("00:00 IST");
});
