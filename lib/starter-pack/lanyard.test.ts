import { describe, expect, it } from "vitest";
import { breeze, CALM, cardPose, carryLanyard, createLanyard, ENTRANCE, entranceY, lanyardAtRest, LANYARD, setAnchor, stepLanyard, toLocal } from "./lanyard";
import { SWAY } from "./layout";
import { STEP } from "./loop";

const run = (s: ReturnType<typeof createLanyard>, n: number, drag: { x: number; y: number } | null = null) => {
  for (let i = 0; i < n; i++) stepLanyard(s, STEP, drag);
};

describe("lanyard", () => {
  it("settles hanging straight", () => {
    const s = createLanyard({ x: 200, y: -40 });
    // The opening swing dies out within 2400 steps, about 20 s at 120 Hz.
    run(s, 2400);
    const { clip, angle } = cardPose(s);
    expect(Math.abs(angle)).toBeLessThan(0.01);
    expect(Math.abs(Math.hypot(s.arm.x - clip.x, s.arm.y - clip.y) - LANYARD.armLen)).toBeLessThan(0.5);
    expect(Math.abs(clip.y - (-40 + LANYARD.segments * LANYARD.segLen))).toBeLessThan(1);
    expect(lanyardAtRest(s)).toBe(true);
  });

  it("gives a negative angle when the card swings right", () => {
    const s = createLanyard({ x: 200, y: -40 }, 0);
    const clip = s.points[s.points.length - 1];
    s.arm.x = clip.x + 100;
    expect(cardPose(s).angle).toBeLessThan(0);
  });

  it("pins the arm to the drag point", () => {
    const s = createLanyard({ x: 200, y: -40 });
    run(s, 60, { x: 400, y: 300 });
    expect(s.arm.x).toBe(400);
    expect(s.arm.y).toBe(300);
    for (let i = 0; i < s.points.length - 1; i++) {
      const a = s.points[i];
      const b = s.points[i + 1];
      expect(Math.abs(Math.hypot(b.x - a.x, b.y - a.y) - LANYARD.segLen)).toBeLessThan(1);
    }
  });

  it("follows a moved anchor", () => {
    const s = createLanyard({ x: 200, y: -40 });
    setAnchor(s, { x: 500, y: -40 });
    // Long enough for the swing the move starts to die out (about 20 s at 120 Hz, as above).
    run(s, 3600);
    expect(Math.abs(cardPose(s).clip.x - 500)).toBeLessThan(1);
  });

  it("maps a pointer through the card's scale", () => {
    expect(toLocal({ x: 160, y: 130 }, { left: 100, top: 100 }, 0.6)).toEqual({ x: 100, y: 50 });
  });
});

describe("natural dangling", () => {
  it("keeps swaying gently in the breeze and never comes to rest", () => {
    const s = createLanyard({ x: 200, y: -40 }, 0);
    let maxAngle = 0;
    let stillSeconds = 0;
    let movedThisSecond = 0;
    for (let i = 0; i < 120 * 60; i++) {
      stepLanyard(s, STEP, null, LANYARD, breeze(i * STEP));
      if (i < 120 * 10) continue;
      maxAngle = Math.max(maxAngle, Math.abs(cardPose(s).angle));
      movedThisSecond = Math.max(movedThisSecond, s.moved);
      if (i % 120 === 119) {
        // A swing slows at its ends, but every second the card visibly moves.
        if (movedThisSecond < 0.1) stillSeconds++;
        movedThisSecond = 0;
      }
    }
    expect(stillSeconds).toBe(0);
    expect(maxAngle).toBeGreaterThan(0.02);
    expect(maxAngle).toBeLessThan(0.15);
  });

  it("drops in from above the page and lands softly on its anchor", () => {
    expect(entranceY(0, -40)).toBeLessThan(-40 - 800);
    expect(entranceY(ENTRANCE.seconds, -40)).toBe(-40);
    expect(entranceY(ENTRANCE.seconds * 2, -40)).toBe(-40);
    let lowest = -Infinity;
    for (let t = 0; t <= ENTRANCE.seconds; t += 0.01) lowest = Math.max(lowest, entranceY(t, -40));
    // One soft overshoot below the anchor, then back: a landing, not a slam.
    expect(lowest - -40).toBeGreaterThan(10);
    expect(lowest - -40).toBeLessThan(60);
    // Still by the end: the hand-off to the breeze has no visible step.
    expect(Math.abs(entranceY(ENTRANCE.seconds - 1e-6, -40) - -40)).toBeLessThan(0.5);
  });

  it("carries the rig in without stretching the strap or slamming the card", () => {
    const restY = -40;
    const s = createLanyard({ x: 200, y: restY - ENTRANCE.drop }, 0);
    const strap = LANYARD.segments * LANYARD.segLen;
    let t = 0;
    let maxStretch = 0;
    let maxJerk = 0;
    let lastVy = 0;
    for (let i = 0; i < 120 * 3; i++) {
      t += STEP;
      if (t <= ENTRANCE.seconds + STEP) carryLanyard(s, 0, entranceY(t, restY) - s.anchor.y, STEP);
      stepLanyard(s, STEP, null);
      let len = 0;
      for (let k = 0; k < s.points.length - 1; k++) {
        len += Math.hypot(s.points[k + 1].x - s.points[k].x, s.points[k + 1].y - s.points[k].y);
      }
      maxStretch = Math.max(maxStretch, Math.abs(len / strap - 1));
      // From the second step: the first only picks up the starting speed.
      if (i > 0) maxJerk = Math.max(maxJerk, Math.abs(s.vel.y - lastVy));
      lastVy = s.vel.y;
    }
    expect(s.anchor.y).toBeCloseTo(restY, 5);
    expect(maxStretch).toBeLessThan(0.01);
    // A gentle brake (under 12,000 px/s²): the old drop lost about 2,600 px/s in a tenth of a second.
    expect(maxJerk).toBeLessThan(100);
    expect(Math.abs(s.arm.y - (restY + strap + LANYARD.armLen))).toBeLessThan(1);
  });

  it("steadies under the pointer: calmed, it barely sways after half a second", () => {
    const sway = (p: typeof LANYARD) => {
      const s = createLanyard({ x: 200, y: -40 }, 60);
      for (let i = 0; i < 240; i++) stepLanyard(s, STEP, null, undefined, breeze(i * STEP));
      for (let i = 0; i < 60; i++) stepLanyard(s, STEP, null, p, 0);
      let lo = Infinity, hi = -Infinity;
      for (let i = 0; i < 120; i++) {
        stepLanyard(s, STEP, null, p, 0);
        lo = Math.min(lo, s.arm.x);
        hi = Math.max(hi, s.arm.x);
      }
      return hi - lo;
    };
    expect(sway(LANYARD)).toBeGreaterThan(20);
    expect(sway(CALM)).toBeLessThan(8);
  });

  it("settles a longer strap hanging from the page's top edge at its full length", () => {
    const p = { ...LANYARD, segLen: 40 };
    const s = createLanyard({ x: 100, y: 0 }, 0, p);
    for (let i = 0; i < 2400; i++) stepLanyard(s, STEP, null, p);
    const { clip } = cardPose(s);
    expect(Math.abs(clip.y - p.segments * p.segLen)).toBeLessThan(1);
    for (let i = 0; i < p.segments; i++) {
      const a = s.points[i];
      const b = s.points[i + 1];
      expect(Math.abs(Math.hypot(b.x - a.x, b.y - a.y) - p.segLen)).toBeLessThan(1);
    }
  });

  /** The card centre's peak-to-peak sway in the breeze alone, sampled from 5 s to 30 s, as the 4b review measured it. */
  const peakToPeak = (segLen: number) => {
    const p = { ...LANYARD, segLen };
    const s = createLanyard({ x: 200, y: 0 }, 0, p);
    let lo = Infinity, hi = -Infinity;
    for (let i = 0; i < Math.round(30 / STEP); i++) {
      stepLanyard(s, STEP, null, p, breeze(i * STEP, segLen));
      if (i * STEP >= 5) {
        lo = Math.min(lo, s.arm.x);
        hi = Math.max(hi, s.arm.x);
      }
    }
    return hi - lo;
  };

  it("sways a longer strap about as far, in card units, as the default one", () => {
    const base = peakToPeak(LANYARD.segLen);
    expect(Math.abs(peakToPeak(50) - base)).toBeLessThan(base * 0.15);
    expect(breeze(1.3, LANYARD.segLen)).toBe(breeze(1.3));
  });

  it("pins the default strap's sway amplitude at SWAY (half of peak to peak)", () => {
    expect(Math.abs(peakToPeak(LANYARD.segLen) / 2 - SWAY)).toBeLessThan(SWAY * 0.05);
  });
});
