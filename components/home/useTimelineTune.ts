"use client";

import { type MouseEvent, type PointerEvent, type RefObject, useEffect, useRef, useState } from "react";
import { BEAT, TAIL, type Tune } from "@/lib/homepage/tune";
import { HOP_MS } from "@/lib/motionVariants";
import { releaseSound, soundTaken, takeSound } from "@/lib/soundFocus";
import type { Synth } from "./timelineSynth";

export type Launch = { when: string; what: string };

const OWNER = "timeline";
/** Set once the "Click to play" hint has been seen, for the rest of the visit. */
const HINT_KEY = "timeline-hint-seen";
/** A pointer only passing over has not read the hint. */
const HINT_READ_MS = 1000;

function hintSeen(): boolean {
  try {
    return sessionStorage.getItem(HINT_KEY) !== null;
  } catch {
    return false;
  }
}
/** Notes are booked this far ahead on the audio clock, so a busy page can't make them stumble. */
const AHEAD = 0.18;

function createPlayer(
  strip: HTMLElement,
  tune: Tune,
  launches: (Launch | null)[],
  show: { playing(on: boolean): void; over(on: boolean): void; line(launch: Launch | null): void },
) {
  const dots = [...strip.querySelectorAll<HTMLElement>(".ticks i")];
  const logos = [...strip.querySelectorAll<HTMLElement>(".marks button")].map((el) => ({
    el,
    months: el.dataset.at!.split(",").map(Number),
  }));
  // Automation stays silent; the dots still run, on the page's own clock.
  const silent = navigator.webdriver || !window.AudioContext;
  let ctx: AudioContext | null = null;
  let synth: Synth | null = null;
  let loading: Promise<void> | null = null;
  let playing = false;
  let take = 0;
  let over = false;
  let under = -1;
  let timer = 0;
  let shows: number[] = [];

  const clock = () => (ctx ? ctx.currentTime : performance.now() / 1000);

  /** Call it straight from the click: Safari only starts sound inside the gesture. */
  function wake(): Promise<void> {
    if (silent) return Promise.resolve();
    ctx ??= new AudioContext();
    const context = ctx;
    loading ??= import("./timelineSynth")
      .then(({ createSynth }) => {
        synth = createSynth(context, tune);
      })
      .catch(() => {
        // Offline or a stale deploy: the dots run without sound, and the next try loads again.
        loading = null;
      });
    return Promise.all([context.resume().catch(() => {}), loading]).then(() => {});
  }

  /** Lights a month: its dot swells most, its neighbours less (`data-near` 0 to 3). */
  function light(month: number, played: boolean) {
    dots.forEach((dot, i) => {
      const gap = Math.abs(i - month);
      if (month >= 0 && gap <= 3) dot.dataset.near = String(gap);
      else delete dot.dataset.near;
      dot.toggleAttribute("data-done", played && i < month);
    });
  }
  function wave(on: boolean) {
    strip.toggleAttribute("data-tune", on);
    if (!on) light(-1, false);
  }
  const hops = new Map<HTMLElement, number>();
  function hop(els: HTMLElement[]) {
    for (const el of els) {
      el.dataset.hop = "";
      window.clearTimeout(hops.get(el));
      hops.set(el, window.setTimeout(() => delete el.dataset.hop, HOP_MS));
    }
  }
  function announce(month: number) {
    const launch = launches[month];
    if (!launch) return;
    show.line(launch);
    hop(logos.filter((logo) => logo.months.includes(month)).map((logo) => logo.el));
  }

  function leave() {
    synth?.letGo();
    if (!over) return;
    over = false;
    under = -1;
    show.over(false);
    if (!playing) {
      wave(false);
      show.line(null);
    }
  }

  function stop(finished = false) {
    if (!playing) return;
    take++;
    playing = false;
    window.clearInterval(timer);
    shows.forEach(window.clearTimeout);
    shows = [];
    synth?.end(finished);
    releaseSound(OWNER);
    wave(false);
    show.line(null);
    show.playing(false);
  }

  async function start() {
    leave();
    const mine = ++take;
    playing = true;
    takeSound(OWNER, stop);
    show.line(null);
    show.playing(true);
    await wake();
    // Stopped, or started again, while the sound was loading.
    if (mine !== take) return;
    synth?.begin();
    wave(true);
    let month = 0;
    let at = clock() + 0.45;
    timer = window.setInterval(() => {
      while (month < tune.months && at < clock() + AHEAD) {
        const now = month++;
        synth?.beat(now, at, launches[now] !== null);
        shows.push(
          window.setTimeout(() => {
            light(now, true);
            announce(now);
            // Phones: keep the playing month in view.
            if (strip.scrollWidth > strip.clientWidth + 2) {
              strip.scrollLeft += dots[now].getBoundingClientRect().left - strip.getBoundingClientRect().left - strip.clientWidth * 0.6;
            }
          }, Math.max(0, (at - clock()) * 1000)),
        );
        at += BEAT;
      }
      if (month >= tune.months && clock() > at + TAIL) stop(true);
    }, 40);
  }

  function hover(x: number) {
    if (playing) return;
    if (!over) {
      over = true;
      show.over(true);
      wave(true);
    }
    let month = 0;
    let best = Infinity;
    dots.forEach((dot, i) => {
      const { left, width } = dot.getBoundingClientRect();
      const gap = Math.abs(left + width / 2 - x);
      if (gap < best) {
        best = gap;
        month = i;
      }
    });
    if (month === under) return;
    under = month;
    light(month, false);
    if (launches[month]) announce(month);
    else show.line(null);
    // A page is silent until its first click or key press, and the dock's music is not talked over.
    if (!navigator.userActivation?.hasBeenActive || soundTaken(OWNER)) return;
    if (synth && ctx?.state === "running") synth.hold(month);
    else void wake();
  }

  async function logo(el: HTMLElement) {
    const found = logos.find((l) => l.el === el);
    if (!found) return;
    const mine = ++take;
    // The notes are short, so the sound is given straight back.
    takeSound(OWNER, () => {});
    releaseSound(OWNER);
    synth?.letGo();
    hop([el]);
    await wake();
    if (mine === take) synth?.logo(found.months);
  }

  const hidden = () => {
    if (!document.hidden) return;
    stop();
    leave();
  };
  document.addEventListener("visibilitychange", hidden);

  return {
    toggle: () => (playing ? stop() : void start()),
    click(target: Element) {
      const button = target.closest<HTMLElement>(".marks button");
      if (playing) stop();
      else if (button) void logo(button);
      else void start();
    },
    hover,
    leave,
    destroy() {
      document.removeEventListener("visibilitychange", hidden);
      stop();
      leave();
      take++;
      hops.forEach((id) => window.clearTimeout(id));
      void ctx?.close();
    },
  };
}

/**
 * Plays the timeline as a tune: a click or tap starts and stops it, moving a
 * mouse along it plays the month underneath, and a logo plays its own notes.
 * `line` is the launch to name under the dots.
 */
export function useTimelineTune(strip: RefObject<HTMLElement | null>, tune: Tune, launches: (Launch | null)[]) {
  const [playing, setPlaying] = useState(false);
  const [over, setOver] = useState(false);
  const [line, setLine] = useState<Launch | null>(null);
  const player = useRef<ReturnType<typeof createPlayer> | null>(null);

  useEffect(() => {
    if (!strip.current) return;
    const made = createPlayer(strip.current, tune, launches, { playing: setPlaying, over: setOver, line: setLine });
    player.current = made;
    return () => {
      player.current = null;
      made.destroy();
    };
  }, [strip, tune, launches]);

  /* The hint: with a mouse, on the first hover; on touch, from the start.
     Reading it, or playing, puts it away for the visit. */
  const [seen, setSeen] = useState(true);
  const [touch, setTouch] = useState(false);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- both are only known in the browser
    setSeen(hintSeen());
    setTouch(window.matchMedia("(hover: none)").matches);
  }, []);
  useEffect(() => {
    if (seen) return;
    const put = () => {
      setSeen(true);
      try {
        sessionStorage.setItem(HINT_KEY, "1");
      } catch {
        // Storage is blocked: it is still put away until the next load.
      }
    };
    if (playing) {
      put();
      return;
    }
    if (!over) return;
    const since = performance.now();
    return () => {
      if (performance.now() - since >= HINT_READ_MS) put();
    };
  }, [seen, playing, over]);
  const hint = seen || playing ? null : touch ? "Tap to play" : over ? "Click to play" : null;

  return {
    playing,
    hint,
    line,
    toggle: () => player.current?.toggle(),
    handlers: {
      onClick: (e: MouseEvent) => player.current?.click(e.target as Element),
      onPointerMove: (e: PointerEvent) => {
        if (e.pointerType === "mouse") player.current?.hover(e.clientX);
      },
      onPointerLeave: () => player.current?.leave(),
    },
  };
}
