"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import {
  Bell,
  CalendarBlank,
  CaretRight,
  Check,
  DownloadSimple,
  Sparkle,
  X,
} from "@phosphor-icons/react/ssr";
import { Button } from "@/components/ui/button";
import { hold, release, remaining, running, startTimer, type HoldTimer } from "@/lib/blog/holdTimer";
import { segment, stepCount, wrap } from "@/lib/blog/nudgeSteps";
import {
  playsOnEntry,
  fillOf,
  focusHolds,
  nextStep,
  powers,
  startDwell,
  toastTimesItself,
  type Opener,
} from "@/lib/blog/slideshow";
import { duration } from "@/lib/motionVariants";

/**
 * The nudge playground's moving part (`NudgePlayground` puts it in a drawn
 * figure's shell): a plain pretend app window, one nudge at a time, a
 * slideshow that shows the six in turn while the window is in view (held by
 * hover and keyboard focus in the figure, stopped by choosing a step), and
 * one slim row under it (the current kind's count, name and what it does; a
 * timeline of six segments along its bottom, each a button that shows its
 * kind). Every show and hide is
 * a CSS transition keyed on `data-open` ("Nudge playground" in
 * app/globals.css), so a nudge turned round mid-flight goes back from where
 * it is. The slideshow never moves focus, traps it or speaks; only what the
 * reader opens does (`lib/blog/slideshow.ts`). The window is decorative but
 * for its nudges, the Batch editor link, the bell and Generate.
 */

type Kind = "banner" | "toast" | "card" | "dialog" | "badge" | "gate";
type How = "close" | "act" | "timeout" | "use" | "switch" | "show";

const KINDS: readonly Kind[] = ["banner", "toast", "card", "dialog", "badge", "gate"];
const NAME: Record<Kind, string> = {
  banner: "Top banner",
  toast: "Toast",
  card: "Floating card",
  dialog: "Centre dialog",
  badge: "Badge",
  gate: "Gate",
};
const MODALS = ["dialog", "gate"] as const;
type Modal = (typeof MODALS)[number];
const isModal = (k: Kind): k is Modal => (MODALS as readonly Kind[]).includes(k);
const CLOSED: Record<Kind, boolean> = { banner: false, toast: false, card: false, dialog: false, badge: false, gate: false };

/**
 * What each kind does, beside its name in the player and in the live line.
 * Short enough that the count, the name and this fit the player's two lines
 * in a phone-width window.
 */
const ABOUT: Record<Kind, string> = {
  banner: "Pushes the page down and rotates.",
  toast: "Rises above the composer, then hides itself.",
  card: "Waits bottom right until you close it.",
  dialog: "Takes the screen. Escape says no.",
  badge: "A dot and a tag. Using either clears it.",
  gate: "Stops an action that cannot run, like Generate.",
};

const AFTER: Record<Exclude<How, "switch" | "show">, [string, string]> = {
  act: ["Acted on.", "Once the user does the thing, the nudge stops for good."],
  timeout: ["Hid itself.", "It asked once and got out of the way."],
  use: ["Cleared by use.", "The user went there, so there is nothing left to point at."],
  close: ["Dismissed.", "In the real service it stays closed, which is what keeps it a nudge."],
};

/** A wide bar shows the label and the sentence; the narrow card shows `short`. */
const MESSAGES = [
  { Icon: Sparkle, label: "New: batch editor", text: "Edit fifty images at once.", short: "New: batch editor", cta: "Try it" },
  { Icon: DownloadSimple, label: "3 free exports left", text: "Resets on Monday.", short: "3 exports left", cta: "See plans" },
  { Icon: CalendarBlank, label: "Live session Thursday", text: "Ask us anything.", short: "Live Q&A Thursday", cta: "Save a seat" },
];

const DWELL = duration.nudgeDwell * 1000;
/** How much of the window must show for the slideshow to run. */
const IN_VIEW = 0.4;
/** Between one nudge going and the next coming: the longest exit (the banner's). */
const GAP = duration.base * 1000;

/** The clock the timers read; only ever called from handlers and timers. */
const now = () => performance.now();

const focusables = (el: Element | null) =>
  el ? [...el.querySelectorAll<HTMLElement>("button:not([disabled]), [href], [tabindex]:not([tabindex='-1'])")] : [];

export default function Playground() {
  const root = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(CLOSED);
  const openRef = useRef(CLOSED);
  /** Who opened what is showing (one nudge at a time). */
  const [by, setBy] = useState<Opener>("auto");
  const byRef = useRef<Opener>("auto");
  const [step, setStep] = useState(0);
  const stepRef = useRef(0);
  const [said, setSaid] = useState<{ kind: Kind; by: Opener; how?: Exclude<How, "switch" | "show"> } | null>(null);
  const lastFocus = useRef<HTMLElement | null>(null);

  /* ── The slideshow ───────────────────────────────────────────────────
     One dwell per nudge on a HoldTimer: hover, keyboard focus, being off
     screen and a hidden tab hold it and keep the time left. `round`
     re-keys the current step's bar so every dwell fills from empty. */
  const [playing, setPlaying] = useState(false);
  const playingRef = useRef(false);
  const show = useRef<HoldTimer | null>(null);
  const showTimeout = useRef<number>(undefined);
  const gapTimeout = useRef<number>(undefined);
  const gapPending = useRef(false);
  const showHolds = useRef(new Set<string>(["view"]));
  const [held, setHeld] = useState(true);
  const [round, setRound] = useState(0);

  /* ── The banner's rotation ───────────────────────────────────────────
     The current segment's fill is the clock: its animation's end moves the
     banner on, so a hold only pauses the fill and keeps the time left.
     Re-keying the fill (`turn`) gives every message its full turn. Under
     reduced motion the same clock runs on a keyframe that shows the
     segment full, so the banner still turns, with fades only. */
  const [at, setAt] = useState(0);
  const atRef = useRef(0);
  const [leaving, setLeaving] = useState<number[]>([]);
  const leaveTimers = useRef(new Map<number, number>());
  const [turn, setTurn] = useState(0);
  const bannerHolds = useRef(new Set<string>());
  const [paused, setPaused] = useState(false);

  /* ── The toast's own lifetime (only while the slideshow is stopped), held while hovered, focused or in a hidden tab. */
  const toast = useRef<HoldTimer | null>(null);
  const toastTimeout = useRef<number>(undefined);
  const [toastShown, setToastShown] = useState(0);

  const el = (kind: Kind) => root.current?.querySelector<HTMLElement>(`[data-nudge="${kind}"]`) ?? null;
  const currentStep = () => root.current?.querySelector<HTMLElement>(".np-track [aria-current='step']") ?? null;

  function bannerHold(why: string, on: boolean) {
    if (on) bannerHolds.current.add(why);
    else bannerHolds.current.delete(why);
    setPaused(bannerHolds.current.size > 0);
  }

  function scheduleToast() {
    window.clearTimeout(toastTimeout.current);
    const t = toast.current;
    if (!t || !running(t)) return;
    toastTimeout.current = window.setTimeout(() => change("toast", false, "timeout"), remaining(t, now()));
  }

  function toastHold(why: string, on: boolean) {
    const t = toast.current;
    if (!t) return;
    toast.current = on ? hold(t, why, now()) : release(t, why, now());
    if (toast.current !== t) scheduleToast();
  }

  function stopToastClock() {
    window.clearTimeout(toastTimeout.current);
    toast.current = null;
  }

  /** Show one message of the banner; the leaving one goes up and out, then drops back below, unseen. */
  function turnTo(i: number) {
    const next = wrap(i, MESSAGES.length);
    const prev = atRef.current;
    if (next !== prev) {
      window.clearTimeout(leaveTimers.current.get(prev));
      window.clearTimeout(leaveTimers.current.get(next));
      leaveTimers.current.set(
        prev,
        window.setTimeout(() => setLeaving((l) => l.filter((n) => n !== prev)), duration.base * 1000)
      );
      setLeaving((l) => [...l.filter((n) => n !== next && n !== prev), prev]);
      atRef.current = next;
      setAt(next);
    }
    setTurn((t) => t + 1);
  }

  /** The toast hides itself after its time, unless the slideshow owns its timing. */
  function startToastClock() {
    stopToastClock();
    if (!toastTimesItself(playingRef.current)) return;
    let t = startTimer(duration.nudgeToast * 1000, now());
    if (document.hidden) t = hold(t, "tab", now());
    toast.current = t;
    scheduleToast();
  }

  /** Who owns what is showing now. A modal the reader owns is paused, focused and trapped. */
  function own(opener: Opener) {
    byRef.current = opener;
    setBy(opener);
  }

  /**
   * Bring one nudge in or send it away, for the reader or the slideshow
   * ("auto"). Only one shows at a time: the others go quietly ("switch").
   */
  function change(kind: Kind, on: boolean, how: How = "close", opener: Opener = "reader") {
    if (opener === "reader") clearGap();
    if (openRef.current[kind] === on) {
      // The reader picking the nudge the slideshow already shows takes it over.
      if (on && opener === "reader" && byRef.current === "auto") {
        if (isModal(kind)) {
          lastFocus.current = document.activeElement as HTMLElement | null;
          setPlay(false);
        }
        own("reader");
        if (kind === "toast") {
          // Written afresh, so the toast's own status reads it out.
          setToastShown((n) => n + 1);
          startToastClock();
        }
        setSaid({ kind, by: "reader" });
      }
      return;
    }
    if (on) for (const k of KINDS) if (k !== kind && openRef.current[k]) change(k, false, "switch", opener);
    const may = powers(opener, isModal(kind));
    if (on && may.takeFocus) lastFocus.current = document.activeElement as HTMLElement | null;

    // Focus inside a nudge the reader sends away goes back to where it came
    // from: whatever opened a modal, or the current step. The slideshow
    // never sends away a nudge holding focus (focus holds it), so it never
    // moves focus.
    const box = el(kind);
    if (!on && opener === "reader" && box?.contains(document.activeElement)) {
      const back = isModal(kind) && byRef.current === "reader" ? lastFocus.current : currentStep();
      const to = back && root.current?.contains(back) ? back : currentStep();
      to?.focus({ preventScroll: true });
    }
    if (!on && isModal(kind)) lastFocus.current = null;

    if (kind === "banner") {
      if (on) {
        leaveTimers.current.forEach((t) => window.clearTimeout(t));
        setLeaving([]);
        atRef.current = 0;
        setAt(0);
        setTurn((t) => t + 1);
      } else {
        bannerHold("hover", false);
        bannerHold("focus", false);
      }
    }
    if (kind === "toast") {
      stopToastClock();
      if (on) {
        setToastShown((n) => n + 1);
        startToastClock();
      }
    }

    const next = { ...openRef.current, [kind]: on };
    openRef.current = next;
    setOpen(next);
    if (on) {
      own(opener);
      stepRef.current = KINDS.indexOf(kind);
      setStep(stepRef.current);
      if (may.pausesShow) setPlay(false);
    }
    if (how !== "switch") setSaid({ kind, by: opener, how: on || how === "show" ? undefined : how });
  }

  /* ── Slideshow steps. ── */
  function scheduleShow() {
    window.clearTimeout(showTimeout.current);
    const t = show.current;
    if (!t || !running(t)) return;
    showTimeout.current = window.setTimeout(advance, remaining(t, now()));
  }

  /** A fresh dwell for the current step, its bar filling from empty. */
  function dwell() {
    show.current = startDwell(DWELL, now(), showHolds.current);
    setRound((r) => r + 1);
    scheduleShow();
  }

  function clearGap() {
    window.clearTimeout(gapTimeout.current);
    gapPending.current = false;
  }

  function stopShow() {
    window.clearTimeout(showTimeout.current);
    clearGap();
    show.current = null;
  }

  /** The dwell is over: the nudge goes out, and once it is out the next comes in. */
  function advance() {
    show.current = null;
    const kind = KINDS[stepRef.current];
    if (openRef.current[kind]) change(kind, false, "switch", "auto");
    const next = KINDS[nextStep(stepRef.current, KINDS.length)];
    gapPending.current = true;
    gapTimeout.current = window.setTimeout(() => {
      gapPending.current = false;
      if (!playingRef.current) return;
      change(next, true, "show", "auto");
      dwell();
    }, GAP);
  }

  /** Start showing, if playing, in view, in a visible tab and not already counting. */
  function kick() {
    if (!playingRef.current || show.current || gapPending.current || showHolds.current.has("view") || document.hidden) return;
    const kind = KINDS[stepRef.current];
    if (!openRef.current[kind]) change(kind, true, "show", "auto");
    dwell();
  }

  function showHold(why: string, on: boolean) {
    const holds = showHolds.current;
    if (holds.has(why) === on) return;
    if (on) holds.add(why);
    else holds.delete(why);
    setHeld(holds.size > 0);
    const t = show.current;
    if (t) {
      show.current = on ? hold(t, why, now()) : release(t, why, now());
      scheduleShow();
    } else if (!on) kick();
  }

  function setPlay(on: boolean) {
    if (playingRef.current === on) return;
    playingRef.current = on;
    setPlaying(on);
    if (!on) return stopShow();
    // Playing, the slideshow owns every nudge's timing and nothing is trapped.
    stopToastClock();
    if (byRef.current === "reader") own("auto");
    kick();
  }

  /**
   * Show a kind: the reader's choice on the timeline. It stops the slideshow:
   * from here the reader drives, until the figure leaves the view and comes back.
   */
  const go = (i: number) => {
    setPlay(false);
    change(KINDS[wrap(i, KINDS.length)], true, "show", "reader");
  };

  const clearBadge = () => {
    if (openRef.current.badge) change("badge", false, "use");
  };

  // The timeline shows once it works: without JavaScript the window is a still picture.
  useEffect(() => {
    if (root.current) root.current.dataset.ready = "";
    const timers = leaveTimers.current;
    return () => {
      window.clearTimeout(toastTimeout.current);
      window.clearTimeout(showTimeout.current);
      window.clearTimeout(gapTimeout.current);
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, []);

  // The handlers the effects below call, kept current.
  /** Back in view, the slideshow resumes unless a modal the reader opened is showing. */
  function resumeOnEntry() {
    if (byRef.current === "reader" && MODALS.some((m) => openRef.current[m])) return;
    setPlay(true);
  }

  const api = useRef({ bannerHold, toastHold, showHold, resumeOnEntry });
  useEffect(() => {
    api.current = { bannerHold, toastHold, showHold, resumeOnEntry };
  });

  // A hidden tab holds every clock.
  useEffect(() => {
    const onVisible = () => {
      api.current.bannerHold("tab", document.hidden);
      api.current.toastHold("tab", document.hidden);
      api.current.showHold("tab", document.hidden);
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, []);

  // The slideshow runs only while the window is in view. Each time it comes
  // into view it plays from where it is (so a reader who stopped it gets it
  // back only after leaving), unless motion is reduced.
  useEffect(() => {
    const win = root.current?.querySelector(".np-window");
    if (!win) return;
    const io = new IntersectionObserver(
      ([e]) => {
        const inView = e.intersectionRatio >= IN_VIEW;
        api.current.showHold("view", !inView);
        if (inView && playsOnEntry(window.matchMedia("(prefers-reduced-motion: reduce)").matches)) api.current.resumeOnEntry();
      },
      { threshold: IN_VIEW }
    );
    io.observe(win);
    return () => io.disconnect();
  }, []);

  // A modal the reader opened takes focus as it opens.
  const modalOpen = MODALS.find((m) => open[m]);
  const trapped = modalOpen && powers(by, true).trapFocus ? modalOpen : undefined;
  useEffect(() => {
    if (!trapped) return;
    const id = requestAnimationFrame(() => focusables(el(trapped))[0]?.focus({ preventScroll: true }));
    return () => cancelAnimationFrame(id);
  }, [trapped]);

  // Escape closes the open modal; Tab stays inside one the reader opened.
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const kind = MODALS.find((m) => openRef.current[m]);
    if (!kind) return;
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      setPlay(false);
      change(kind, false, "close");
      return;
    }
    if (e.key !== "Tab" || !powers(byRef.current, true).trapFocus) return;
    const f = focusables(el(kind));
    if (!f.length) return;
    const i = f.indexOf(document.activeElement as HTMLElement);
    if (e.shiftKey && i <= 0) {
      e.preventDefault();
      f[f.length - 1].focus();
    } else if (!e.shiftKey && (i === -1 || i === f.length - 1)) {
      e.preventDefault();
      f[0].focus();
    }
  };

  /** Touching a modal the slideshow opened stops the slideshow, so it stays while the reader deals with it. */
  const claim = () => {
    if (byRef.current === "auto") setPlay(false);
  };

  const kind = KINDS[step];
  const dataOpen = (k: Kind) => (open[k] ? "" : undefined);
  /** `aria-modal` only on a modal the reader opened: the slideshow's leave the page as it is. */
  const ariaModal = (k: Modal) => (open[k] && by === "reader" ? "true" : undefined);
  const fill = fillOf(playing, held);

  return (
    <div
      ref={root}
      className="np"
      onKeyDown={onKeyDown}
      // Hover or keyboard focus anywhere in the figure holds the slideshow.
      onPointerEnter={(e) => e.pointerType !== "touch" && showHold("hover", true)}
      onPointerLeave={(e) => e.pointerType !== "touch" && showHold("hover", false)}
      onFocus={(e) =>
        showHold(
          "focus",
          focusHolds({
            inNudge: !!e.target.closest("[data-nudge]"),
            keyboard: e.target.matches(":focus-visible"),
          })
        )
      }
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && showHold("focus", false)}
    >
      <div className="fig-card np-window" role="group" aria-label="A pretend app">
        <div className="np-head">
          <span className="np-brand" aria-hidden="true">
            <span className="np-mark" />
            <span>Workspace</span>
          </span>
          <span className="np-head-end">
            <button type="button" className="np-navlink" onClick={clearBadge}>
              Batch editor
              <span className="np-nudge np-newtag" data-open={dataOpen("badge")}>
                <span className="np-dot" aria-hidden="true" />
                New
              </span>
            </button>
            <button type="button" className="np-icon np-bell" aria-label={open.badge ? "Updates, 1 new" : "Updates"} onClick={clearBadge}>
              <Bell weight="bold" aria-hidden />
              <span className="np-nudge np-bell-dot" data-open={dataOpen("badge")} aria-hidden="true" />
            </button>
          </span>
        </div>

        {/* 1. Top banner: pushes the page down. */}
        <div className="np-banner-wrap" data-nudge="banner" data-open={dataOpen("banner")} inert={!open.banner}>
          <div>
            <div
              className="np-banner"
              role="group"
              aria-label="Announcement"
              onPointerEnter={(e) => e.pointerType !== "touch" && bannerHold("hover", true)}
              onPointerLeave={(e) => e.pointerType !== "touch" && bannerHold("hover", false)}
              // Keyboard focus only: a clicked dot must not hold the rotation.
              onFocus={(e) => e.target.matches(":focus-visible") && bannerHold("focus", true)}
              onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && bannerHold("focus", false)}
            >
              <div className="np-msgs">
                {MESSAGES.map(({ Icon, ...m }, i) => (
                  <div key={m.cta} className="np-msg" data-at={i === at ? "here" : leaving.includes(i) ? "gone" : undefined}>
                    <span className="np-bico" aria-hidden="true">
                      <Icon weight="bold" />
                    </span>
                    <span className="np-blabel">{m.label}</span>
                    <span className="np-btext">{m.text}</span>
                    <span className="np-bshort">{m.short}</span>
                    <button type="button" className="np-link" onClick={() => change("banner", false, "act")}>
                      {m.cta}
                      <CaretRight weight="bold" aria-hidden />
                    </button>
                  </div>
                ))}
              </div>
              <div className="np-pager" data-paused={paused || undefined}>
                {MESSAGES.map((m, i) => (
                  <button
                    key={m.cta}
                    type="button"
                    aria-label={`Message ${i + 1} of ${MESSAGES.length}`}
                    aria-current={i === at}
                    data-done={segment(i, at) === "done" || undefined}
                    onClick={() => turnTo(i)}
                  >
                    <span
                      key={i === at ? turn : "idle"}
                      className="np-fill"
                      data-turning={(open.banner && i === at) || undefined}
                      onAnimationEnd={() => {
                        if (openRef.current.banner) turnTo(atRef.current + 1);
                      }}
                    />
                  </button>
                ))}
              </div>
              <button type="button" className="np-icon" aria-label="Dismiss announcement" onClick={() => change("banner", false, "close")}>
                <X weight="bold" aria-hidden />
              </button>
            </div>
          </div>
        </div>

        <div className="np-canvas">
          <p className="np-ctitle" aria-hidden="true">
            Spring campaign
          </p>
          <p className="np-mono" aria-hidden="true">
            8 IMAGES
          </p>
          <div className="np-composer">
            <span aria-hidden="true">Describe the next image</span>
            <Button size="xs" onClick={() => change("gate", true)}>
              Generate
            </Button>
          </div>

          {/* 2. Toast: rises above the composer. */}
          <div
            className="np-nudge np-toast np-surface"
            data-nudge="toast"
            data-open={dataOpen("toast")}
            role="status"
            // The slideshow's showings are not read out; the reader's are.
            aria-live={powers(by, false).announce ? undefined : "off"}
            inert={!open.toast}
            onPointerEnter={(e) => e.pointerType !== "touch" && toastHold("hover", true)}
            onPointerLeave={(e) => e.pointerType !== "touch" && toastHold("hover", false)}
            onFocus={() => toastHold("focus", true)}
            onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && toastHold("focus", false)}
          >
            {/* Written afresh for each showing, so each one the reader opens is announced. */}
            {toastShown > 0 && <p key={toastShown}>Low on credits. Top up to keep going.</p>}
            <Button variant="secondary" size="xs" onClick={() => change("toast", false, "act")}>
              Top up
            </Button>
            <button type="button" className="np-icon" aria-label="Dismiss" onClick={() => change("toast", false, "close")}>
              <X weight="bold" aria-hidden />
            </button>
          </div>

          {/* 3. Floating card: bottom right. */}
          <div
            className="np-nudge np-card np-surface"
            data-nudge="card"
            data-open={dataOpen("card")}
            role="group"
            aria-label="Suggestion"
            inert={!open.card}
          >
            <div className="np-art">
              <div className="np-stack" aria-hidden="true">
                <i />
                <i />
                <i />
              </div>
              <button type="button" className="np-icon" aria-label="Dismiss" onClick={() => change("card", false, "close")}>
                <X weight="bold" aria-hidden />
              </button>
            </div>
            <div className="np-card-body">
              <p className="np-tag np-mono">
                <span className="np-dot" aria-hidden="true" />
                NEW
              </p>
              <p className="np-title">Try the new batch editor</p>
              <p className="np-text">Change fifty images in one pass, then export them together.</p>
              <Button className="mt-2 w-full" onClick={() => change("card", false, "act")}>
                Open batch editor
              </Button>
            </div>
          </div>
        </div>

        {/* 4. Centre dialog. */}
        <Scrim kind="dialog" open={open.dialog} onClaim={claim} onClose={() => change("dialog", false, "close")}>
          <div className="np-modal np-surface" role="dialog" aria-modal={ariaModal("dialog")} aria-labelledby="np-dialog-title" aria-describedby="np-dialog-text">
            <div className="np-art">
              <div className="np-frame" aria-hidden="true">
                <span className="np-tick">
                  <Check weight="bold" />
                </span>
              </div>
              <button type="button" className="np-icon" aria-label="Close" onClick={() => change("dialog", false, "close")}>
                <X weight="bold" aria-hidden />
              </button>
            </div>
            <div className="np-modal-body">
              <p className="np-title" id="np-dialog-title">
                Your first project is done
              </p>
              <p className="np-text" id="np-dialog-text">
                Share it with your team, or start the next one in the same style.
              </p>
              <div className="np-actions">
                <Button variant="secondary" onClick={() => change("dialog", false, "close")}>
                  Maybe later
                </Button>
                <Button onClick={() => change("dialog", false, "act")}>Share project</Button>
              </div>
            </div>
          </div>
        </Scrim>

        {/* 6. Gate: also what Generate meets. No close button: the choice is the point. */}
        <Scrim kind="gate" open={open.gate} onClaim={claim} onClose={() => change("gate", false, "close")}>
          <div className="np-modal np-surface" role="alertdialog" aria-modal={ariaModal("gate")} aria-labelledby="np-gate-title" aria-describedby="np-gate-text">
            <div className="np-art">
              <div className="np-gauge" aria-hidden="true">
                <div className="np-gauge-track">
                  <b />
                </div>
                <div className="np-gauge-row">
                  <span className="np-mono">0 LEFT</span>
                  <span className="np-mono">20</span>
                </div>
              </div>
            </div>
            <div className="np-modal-body">
              <p className="np-title" id="np-gate-title">
                You&apos;re out of credits
              </p>
              <p className="np-text" id="np-gate-text">
                This image needs 4 credits and you have 0. Upgrade for 500 a month, or wait for your free ones to refill on Monday.
              </p>
              <div className="np-actions">
                <Button variant="secondary" onClick={() => change("gate", false, "close")}>
                  Not now
                </Button>
                <Button onClick={() => change("gate", false, "act")}>Upgrade</Button>
              </div>
            </div>
          </div>
        </Scrim>

      </div>

      {/* The player: one slim row under the window. The count, name and what
          the kind does, two lines at most; the timeline along the bottom, a
          segment per kind, each a button that shows its kind. */}
      <div className="np-foot">
        <div className="np-now">
          <span className="np-count">{stepCount(step, KINDS.length)}</span>
          <p className="np-copy">
            <span className="np-name">{NAME[kind]}</span> {ABOUT[kind]}
          </p>
        </div>
        <div className="np-track" role="group" aria-label="Nudges">
          {KINDS.map((k, i) => (
            <button
              key={k}
              type="button"
              aria-label={`Show ${NAME[k]}`}
              aria-current={i === step ? "step" : undefined}
              data-seg={segment(i, step)}
              onClick={() => go(i)}
            >
              {i === step && <span key={round} className="np-seg-fill" data-fill={fill} />}
            </button>
          ))}
        </div>
        {/* What the kind does, or what the last press did: read out, not shown. The slideshow's own changes stay quiet. */}
        <p className="sr-only" aria-live={said?.by === "auto" ? "off" : "polite"}>
          {said === null || (said.kind === "toast" && said.how === undefined) ? null : said.how === undefined ? (
            `${NAME[said.kind]}. ${ABOUT[said.kind]}`
          ) : (
            `${NAME[said.kind]}: ${AFTER[said.how][0]} ${AFTER[said.how][1]}`
          )}
        </p>
      </div>
    </div>
  );
}

/**
 * A modal's backdrop over the pretend window: a click on it (not on the
 * modal) says no. Any touch or focus inside claims it from the slideshow.
 */
function Scrim({
  kind,
  open,
  onClaim,
  onClose,
  children,
}: {
  kind: Modal;
  open: boolean;
  onClaim: () => void;
  onClose: () => void;
  children: ReactNode;
}) {
  return (
    <div
      className="np-nudge np-scrim"
      data-nudge={kind}
      data-open={open ? "" : undefined}
      inert={!open}
      onPointerDown={onClaim}
      onFocus={onClaim}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {children}
    </div>
  );
}
