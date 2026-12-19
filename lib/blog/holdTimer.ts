/**
 * A countdown that holds for any number of reasons and keeps the time left:
 * the nudge playground's toast hides after a few seconds, but not while it is
 * hovered, focused or in a hidden tab, and a hold never restarts the count.
 * Pure: every step takes the time (`now`, in ms) and returns a new timer, so
 * the component only owns one `setTimeout` for `remaining`.
 */
export type HoldTimer = {
  /** Time left when the clock last stopped, or when it started. */
  left: number;
  /** When the clock last started running; null while held. */
  since: number | null;
  /** Why it is held; it runs only when this is empty. */
  holds: readonly string[];
};

/** A fresh count of `ms`, running from `now`, with no holds. */
export function startTimer(ms: number, now: number): HoldTimer {
  return { left: Math.max(0, ms), since: now, holds: [] };
}

/** Time left at `now`, never below zero. */
export function remaining(t: HoldTimer, now: number): number {
  return Math.max(0, t.since === null ? t.left : t.left - (now - t.since));
}

/** Whether the clock is counting down at all. */
export function running(t: HoldTimer): boolean {
  return t.since !== null;
}

/** Hold for `why`. The first hold stops the clock and banks the time left; a repeat is a no-op. */
export function hold(t: HoldTimer, why: string, now: number): HoldTimer {
  if (t.holds.includes(why)) return t;
  return { left: remaining(t, now), since: null, holds: [...t.holds, why] };
}

/** Let go of `why`. The last release starts the clock again from the time it had left. */
export function release(t: HoldTimer, why: string, now: number): HoldTimer {
  if (!t.holds.includes(why)) return t;
  const holds = t.holds.filter((h) => h !== why);
  return { left: t.left, since: holds.length ? null : now, holds };
}
