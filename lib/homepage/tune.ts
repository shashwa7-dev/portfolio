/**
 * "Morning", the timeline as a tune: one dot is one beat, a year is one bar
 * held by one soft chord, and a flute moves slowly over it. Pitches are
 * semitones above D4. Pure: `components/home/timelineSynth.ts` makes the
 * sound and `components/home/useTimelineTune.ts` runs it.
 */
export const BEAT = 0.42;
/** Kept after the last beat, in seconds, while the last note fades. */
export const TAIL = 2.2;

type Bar = { pad: readonly number[]; line: readonly (readonly [month: number, pitch: number])[] };

const OPENING: Bar[] = [
  { pad: [0, 7, 14, 16], line: [[0, 7], [5, 9], [7, 7], [11, 4]] },
  { pad: [5, 12, 19, 21], line: [[2, 5], [5, 9], [9, 7]] },
  { pad: [-3, 4, 7, 12], line: [[2, 4], [5, 12], [8, 11], [10, 9]] },
  { pad: [5, 9, 12, 19], line: [[2, 12], [5, 9], [8, 7], [11, 5]] },
];
/** Always the last bar, so the tune comes to rest however many years there are. */
const CLOSING: Bar = { pad: [0, 7, 12, 16], line: [[0, 4], [4, 7], [8, 2], [9, 0]] };

/** The bars for `years` years: the four as written, then the middle ones again, then the ending. */
function barsFor(years: number): Bar[] {
  return Array.from({ length: years }, (_, y) => {
    if (y === years - 1) return CLOSING;
    return y < OPENING.length ? OPENING[y] : OPENING[1 + ((y - 1) % 3)];
  });
}

export type Note = { month: number; pitch: number; beats: number };
export type Tune = {
  months: number;
  pads: (readonly number[])[];
  notes: Note[];
  /** The flute's height at each month, eased between notes: the wave the dots make. */
  curve: number[];
};

/**
 * `launches` are the months with a milestone. Each gets a flute note: one
 * that falls between the melody's own repeats the pitch being held there.
 */
export function buildTune(years: number, launches: readonly number[]): Tune {
  const bars = barsFor(years);
  const months = years * 12;
  const pitches = new Map(bars.flatMap((bar, y) => bar.line.map(([m, p]) => [y * 12 + m, p] as const)));
  for (const month of [...launches].sort((a, b) => a - b)) {
    if (pitches.has(month)) continue;
    let held = month;
    while (held > 0 && !pitches.has(held)) held--;
    pitches.set(month, pitches.get(held) ?? 0);
  }
  const line = [...pitches].sort(([a], [b]) => a - b);
  const notes = line.map(([month, pitch], i) => ({ month, pitch, beats: (line[i + 1]?.[0] ?? months + 3) - month }));
  const curve = Array.from({ length: months }, (_, month) => {
    const from = noteAt(notes, month);
    const to = notes[notes.indexOf(from) + 1] ?? from;
    const along = to === from ? 0 : (month - from.month) / (to.month - from.month);
    return from.pitch + (to.pitch - from.pitch) * (0.5 - Math.cos(along * Math.PI) / 2);
  });
  return { months, pads: bars.map((bar) => bar.pad), notes, curve };
}

/** The note sounding at `month`. */
export function noteAt(notes: Note[], month: number): Note {
  return notes.findLast((n) => n.month <= month) ?? notes[0];
}

/** How far a dot rides up (negative) or down on the wave, in px. */
export function lift(pitch: number): number {
  return Math.round((6 - pitch) * 105) / 100;
}
