import { hold, startTimer, type HoldTimer } from "./holdTimer";
import { wrap } from "./nudgeSteps";

/**
 * The nudge playground's slideshow, kept pure so it can be tested. In view,
 * it shows each nudge in turn and loops: the nudge comes in, stays for a
 * dwell, goes out, the next one comes in. Hover, keyboard focus, being off
 * screen or a hidden tab hold the dwell and keep the time left (a
 * `HoldTimer`); the reader choosing a step stops it. What a nudge may do depends on
 * who opened it: the slideshow never moves focus, traps it or speaks, and
 * only the reader's own presses do.
 */

/** Who brought a nudge in: the slideshow, or the reader (a step, an arrow, Generate). */
export type Opener = "auto" | "reader";

/** The step after `i`, looping back to the first after the last. */
export function nextStep(i: number, n: number): number {
  return wrap(i + 1, n);
}

/**
 * Whether the slideshow plays when the figure comes into view: every time,
 * so a reader who stopped it (by choosing a step) gets it back only after
 * leaving and coming back; never under reduced motion, where the reader's
 * steps are the only way through.
 */
export function playsOnEntry(reducedMotion: boolean): boolean {
  return !reducedMotion;
}

/** What a nudge may do, by who opened it and whether it is a modal (the dialog, the gate). */
export type Powers = {
  /** Move focus into it as it opens, and back out as it closes. */
  takeFocus: boolean;
  /** Keep Tab inside it and say `aria-modal`. */
  trapFocus: boolean;
  /** Put what it does in the live line. */
  announce: boolean;
  /** Stop the slideshow: a modal the reader opened is theirs until they close it. */
  pausesShow: boolean;
};
export function powers(by: Opener, modal: boolean): Powers {
  const reader = by === "reader";
  return { takeFocus: reader && modal, trapFocus: reader && modal, announce: reader, pausesShow: reader && modal };
}

/** The toast hides itself after a few seconds only while the slideshow is stopped; playing, the slideshow owns the timing. */
export function toastTimesItself(playing: boolean): boolean {
  return !playing;
}

/** A fresh dwell of `ms` from `now`, already held for every reason that stands. */
export function startDwell(ms: number, now: number, holds: Iterable<string>): HoldTimer {
  let t = startTimer(ms, now);
  for (const why of holds) t = hold(t, why, now);
  return t;
}

/**
 * Whether focus in the window holds the slideshow. Keyboard focus anywhere
 * in it does, and any focus inside a nudge, so the slideshow never sends away
 * the nudge holding focus. A mouse press on the window's own buttons does not.
 */
export function focusHolds(at: { inNudge: boolean; keyboard: boolean }): boolean {
  return at.inNudge || at.keyboard;
}

/** How the current step's bar shows: filling while it plays, frozen while held, full while stopped. */
export type Fill = "filling" | "held" | "full";
export function fillOf(playing: boolean, held: boolean): Fill {
  return !playing ? "full" : held ? "held" : "filling";
}
