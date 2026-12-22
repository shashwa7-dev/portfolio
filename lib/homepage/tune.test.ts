import { describe, expect, it } from "vitest";
import { sideProjects } from "../projectsData";
import { organizations } from "../workData";
import { buildTimeline } from "./timeline";
import { buildTune, noteAt } from "./tune";

/** The line Shashwat approved, for the five years 2022 to 2026. */
const APPROVED = [[0,7],[5,9],[7,7],[11,4],[14,5],[17,9],[21,7],[26,4],[29,12],[32,11],[34,9],[38,12],[41,9],[44,7],[47,5],[48,4],[52,7],[56,2],[57,0]];

const timelineAt = (now: string) =>
  buildTimeline({ organizations, sideProjects, now: new Date(now), timeZone: "Asia/Kolkata" });
const launchesOf = (t: ReturnType<typeof timelineAt>) =>
  t.years.flatMap(({ months }, y) => months.flatMap((entries, m) => (entries.length ? [y * 12 + m] : [])));

describe("the timeline's tune", () => {
  it("is the approved melody and chords over five years", () => {
    const tune = buildTune(5, []);
    expect(tune.notes.map((n) => [n.month, n.pitch])).toEqual(APPROVED);
    expect(tune.pads).toEqual([[0, 7, 14, 16], [5, 12, 19, 21], [-3, 4, 7, 12], [5, 9, 12, 19], [0, 7, 12, 16]]);
    expect(tune.months).toBe(60);
  });

  it("adds nothing to the melody for the launches of December 2026", () => {
    const t = timelineAt("2026-12-22");
    expect(t.years).toHaveLength(5);
    expect(buildTune(5, launchesOf(t)).notes.map((n) => [n.month, n.pitch])).toEqual(APPROVED);
  });

  it.each([5, 6, 7, 9, 12])("over %i years covers every month and still ends at rest", (years) => {
    const tune = buildTune(years, []);
    expect(tune.pads).toHaveLength(years);
    expect(tune.curve).toHaveLength(years * 12);
    expect(tune.curve.every(Number.isFinite)).toBe(true);
    expect(tune.notes.at(-1)).toMatchObject({ month: years * 12 - 3, pitch: 0 });
    // Each note is held until the next, so there is never a hole.
    tune.notes.slice(0, -1).forEach((n, i) => expect(n.month + n.beats).toBe(tune.notes[i + 1].month));
  });

  it("gives a launch between two notes the pitch being held there", () => {
    const tune = buildTune(5, [2]);
    expect(tune.notes[1]).toEqual({ month: 2, pitch: 7, beats: 3 });
    expect(noteAt(tune.notes, 1)).toEqual({ month: 0, pitch: 7, beats: 2 });
  });

  it("keeps working when the timeline gains a year", () => {
    const t = timelineAt("2027-01-02");
    const launches = launchesOf(t);
    const tune = buildTune(t.years.length, launches);
    expect(tune.months).toBe(72);
    for (const m of launches) expect(tune.notes.some((n) => n.month === m)).toBe(true);
  });
});
