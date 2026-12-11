import { describe, expect, it } from "vitest";
import { createLanyard, LANYARD, stepLanyard } from "./lanyard";
import { STEP } from "./loop";
import { STRANDS, strandsPath } from "./strands";

/** Every number in a subpath, as [x, y] pairs. */
const pairs = (sub: string) => {
  const n = (sub.match(/-?\d+(\.\d+)?(e-?\d+)?/g) ?? []).map(Number);
  const out: [number, number][] = [];
  for (let i = 0; i + 1 < n.length; i += 2) out.push([n[i], n[i + 1]]);
  return out;
};

describe("the strap's two threads", () => {
  const hanging = () => {
    const s = createLanyard({ x: 100, y: 0 }, 0);
    for (let i = 0; i < 1200; i++) stepLanyard(s, STEP, null);
    return s;
  };

  it("makes two subpaths, 6 apart in a straight strap and meeting at the clip", () => {
    const s = hanging();
    const d = strandsPath(s.points, -40, s.points[LANYARD.segments].x, s.points[LANYARD.segments].y - 30);
    const subs = d.split("M").filter(Boolean);
    expect(subs).toHaveLength(2);
    const [a, b] = subs.map(pairs);
    expect(Math.abs(a[0][0] - b[0][0])).toBeCloseTo(STRANDS.spacing, 5);
    expect(a[0][1]).toBe(-40);
    expect(b[0][1]).toBe(-40);
    expect(a[a.length - 1]).toEqual(b[b.length - 1]);
    // Straight run up past the anchor: no cap at the page's top edge.
    expect(a[1][1]).toBeCloseTo(0, 6);
  });

  it("stays parallel while it swings: spacing is 6 across the normal", () => {
    const pts = [
      { x: 0, y: 0 },
      { x: 20, y: 20 },
      { x: 40, y: 40 },
      { x: 60, y: 60 },
    ];
    const d = strandsPath(pts, -40, 60, 30);
    const [a, b] = d.split("M").filter(Boolean).map(pairs);
    // The first point of each side sits on the diagonal's normal-free start (tangent vertical-ish only for index 0).
    const gap = Math.hypot(a[1][0] - b[1][0], a[1][1] - b[1][1]);
    expect(gap).toBeCloseTo(STRANDS.spacing, 5);
  });
});
