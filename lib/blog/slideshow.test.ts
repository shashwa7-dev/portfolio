import { describe, expect, it } from "vitest";
import { release, remaining, running } from "./holdTimer";
import { fillOf, focusHolds, nextStep, playsOnEntry, powers, startDwell, toastTimesItself } from "./slideshow";

describe("slideshow", () => {
  it("steps through the six in order and loops", () => {
    expect([0, 1, 2, 3, 4, 5].map((i) => nextStep(i, 6))).toEqual([1, 2, 3, 4, 5, 0]);
  });

  it("plays each time it comes into view, but never on its own under reduced motion", () => {
    expect(playsOnEntry(false)).toBe(true);
    expect(playsOnEntry(true)).toBe(false);
  });

  it("never lets the slideshow take focus, trap it, speak or stop itself", () => {
    for (const modal of [false, true]) {
      expect(powers("auto", modal)).toEqual({ takeFocus: false, trapFocus: false, announce: false, pausesShow: false });
    }
  });

  it("gives a modal the reader opened focus, the trap and the floor", () => {
    expect(powers("reader", true)).toEqual({ takeFocus: true, trapFocus: true, announce: true, pausesShow: true });
    expect(powers("reader", false)).toEqual({ takeFocus: false, trapFocus: false, announce: true, pausesShow: false });
  });

  it("lets the toast time itself only while the slideshow is stopped", () => {
    expect(toastTimesItself(true)).toBe(false);
    expect(toastTimesItself(false)).toBe(true);
  });

  it("starts a dwell held for every standing reason, and keeps the time left", () => {
    const free = startDwell(6000, 0, []);
    expect(running(free)).toBe(true);
    expect(remaining(free, 1000)).toBe(5000);

    const offscreen = startDwell(6000, 0, ["view", "hover"]);
    expect(running(offscreen)).toBe(false);
    expect(remaining(offscreen, 9000)).toBe(6000);
    const back = release(release(offscreen, "view", 9000), "hover", 10000);
    expect(remaining(back, 12000)).toBe(4000);
  });

  it("holds on keyboard focus or focus in a nudge, not on a mouse press elsewhere", () => {
    expect(focusHolds({ inNudge: false, keyboard: true })).toBe(true);
    expect(focusHolds({ inNudge: true, keyboard: false })).toBe(true);
    expect(focusHolds({ inNudge: false, keyboard: false })).toBe(false);
  });

  it("fills the current bar while playing, freezes it while held, shows it full when stopped", () => {
    expect(fillOf(true, false)).toBe("filling");
    expect(fillOf(true, true)).toBe("held");
    expect(fillOf(false, true)).toBe("full");
    expect(fillOf(false, false)).toBe("full");
  });
});
