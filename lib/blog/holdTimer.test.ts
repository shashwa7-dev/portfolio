import { describe, expect, it } from "vitest";
import { hold, release, remaining, running, startTimer } from "./holdTimer";

describe("holdTimer", () => {
  it("counts down from the start", () => {
    const t = startTimer(4000, 1000);
    expect(running(t)).toBe(true);
    expect(remaining(t, 1000)).toBe(4000);
    expect(remaining(t, 2500)).toBe(2500);
    expect(remaining(t, 9000)).toBe(0);
  });

  it("keeps the time left through a hold instead of restarting", () => {
    let t = startTimer(4000, 0);
    t = hold(t, "hover", 1500);
    expect(running(t)).toBe(false);
    expect(remaining(t, 60_000)).toBe(2500);
    t = release(t, "hover", 60_000);
    expect(running(t)).toBe(true);
    expect(remaining(t, 61_000)).toBe(1500);
  });

  it("runs again only when every hold is let go", () => {
    let t = startTimer(4000, 0);
    t = hold(t, "hover", 1000);
    t = hold(t, "focus", 2000);
    t = release(t, "hover", 3000);
    expect(running(t)).toBe(false);
    expect(remaining(t, 5000)).toBe(3000);
    t = release(t, "focus", 5000);
    expect(remaining(t, 6000)).toBe(2000);
  });

  it("ignores a repeated hold and a release it never had", () => {
    let t = startTimer(4000, 0);
    const held = hold(t, "tab", 1000);
    expect(hold(held, "tab", 3000)).toBe(held);
    t = release(startTimer(4000, 0), "hover", 500);
    expect(remaining(t, 500)).toBe(3500);
  });
});
