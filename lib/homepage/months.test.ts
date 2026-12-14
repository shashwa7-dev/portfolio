import { describe, expect, it } from "vitest";
import {
  compareMonths,
  formatMonth,
  monthIndex,
  monthOf,
  parsePeriodMonth,
  parseShipDate,
} from "./months";

describe("months", () => {
  it("parses a ship date", () => {
    expect(parseShipDate("Jun 2022")).toEqual({ year: 2022, month: 6 });
    expect(parseShipDate("2026")).toBeNull();
    expect(parseShipDate(undefined)).toBeNull();
    expect(parseShipDate("Sept 2022")).toBeNull();
  });
  it("parses a period bound", () => {
    expect(parsePeriodMonth("01.2026")).toEqual({ year: 2026, month: 1 });
    expect(() => parsePeriodMonth("13.2026")).toThrow();
    expect(() => parsePeriodMonth("Jun 2022")).toThrow();
  });
  it("indexes and formats", () => {
    expect(monthIndex({ year: 2022, month: 6 }, 2022)).toBe(5);
    expect(monthIndex({ year: 2026, month: 12 }, 2022)).toBe(59);
    expect(formatMonth({ year: 2022, month: 6 })).toBe("Jun 2022");
  });
  it("compares", () => {
    expect(compareMonths({ year: 2022, month: 6 }, { year: 2023, month: 1 })).toBeLessThan(0);
    expect(compareMonths({ year: 2022, month: 6 }, { year: 2022, month: 6 })).toBe(0);
  });
  it("reads the calendar month in a zone", () => {
    expect(monthOf(new Date("2026-12-10T05:12:00Z"), "Asia/Kolkata")).toEqual({ year: 2026, month: 12 });
    expect(monthOf(new Date("2026-12-31T20:00:00Z"), "Asia/Kolkata")).toEqual({ year: 2027, month: 1 });
  });
});
