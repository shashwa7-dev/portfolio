"use client";

import { useState, type CSSProperties } from "react";
import { Pause, Play } from "@phosphor-icons/react/ssr";
import { STRIP_PHRASES } from "@/lib/homepage/content";
import { contactEmail } from "@/lib/siteLinks";
import { tickerControl } from "@/lib/ticker";

/**
 * One run of the phrases is about 68 characters of Doto at 0.62em each plus
 * three stars, so about 47em wide (2100px at a 900px-tall screen, where the
 * words are 45px). The -50% drift is only seamless if one sequence covers
 * the whole strip. The words scale with the screen's height, so the run is
 * widest on tall screens, where it already exceeds the width, and the
 * narrowest run against the widest screen is a 32:9 monitor (5120 x 1440:
 * 72px words, a 3400px run): two runs, 6800px, cover it, and phones (27px
 * words, 1280px run, under 500px wide) are covered by one. The track hands
 * the count to CSS, which stretches the loop by it, so `--duration-strip`
 * stays the time for one run. Speed check: the old run (845px) took 60s, about
 * 14px/s; the new run (about 2100px at 1440 x 900) takes 150s, so the drift
 * stays about 14px/s there. Both scale with the words, so the speed is the
 * same on any desktop screen.
 */
const REPEATS = 2;

/** A 5 x 5 dot star (Doto has no star glyph), in the strip's dim ink. */
function Star() {
  const lit = [[2, 0], [2, 1], [0, 2], [1, 2], [2, 2], [3, 2], [4, 2], [2, 3], [2, 4]];
  return (
    <svg aria-hidden className="strip-sep" viewBox="0 0 5 5" width="0.6em" height="0.6em" fill="currentColor">
      {lit.map(([x, y]) => (
        <circle key={`${x}:${y}`} cx={x + 0.5} cy={y + 0.5} r={0.42} />
      ))}
    </svg>
  );
}

function Phrases({ repeat }: { repeat?: boolean }) {
  return (
    <ul aria-hidden={repeat || undefined} data-strip-repeat={repeat ? "" : undefined} className="strip-set font-dot">
      {STRIP_PHRASES.map((phrase) => (
        <li key={phrase} data-lit={phrase === STRIP_PHRASES[0] ? "" : undefined}>
          {phrase}
          <Star />
        </li>
      ))}
      <li>
        {contactEmail}
        <Star />
      </li>
    </ul>
  );
}

/** The run, repeated; only the very first run is read out. */
function Sequence({ copy }: { copy?: boolean }) {
  return (
    <div aria-hidden={copy || undefined} data-strip-copy={copy ? "" : undefined} className="strip-seq">
      {Array.from({ length: REPEATS }, (_, i) => (
        <Phrases key={i} repeat={copy || i > 0} />
      ))}
    </div>
  );
}

/**
 * The band at the foot of the first screen: availability, focus, place and
 * address, drifting slowly. The sequence is rendered twice so the -50% loop
 * has no seam; everything but its first run is hidden from assistive tech.
 * Hover pauses it, and the button pauses it for touch and keyboard (WCAG
 * 2.2.2); the button sits at the left end, clear of the chat bubble. Under
 * reduced motion it stands still on one run, the repeats and the button go,
 * and phrases that do not fit on the line are dropped whole. Without
 * JavaScript the button cannot work, so the strip takes the same still
 * (`body:has(.no-script)` in app/globals.css).
 */
export default function Strip() {
  const [paused, setPaused] = useState(false);
  const control = tickerControl(paused);
  const Icon = control.icon === "pause" ? Pause : Play;
  return (
    <div className="strip" data-paused={paused || undefined}>
      <div className="strip-track" style={{ "--strip-repeats": REPEATS } as CSSProperties}>
        <Sequence />
        <Sequence copy />
      </div>
      <button
        type="button"
        onClick={() => setPaused((p) => !p)}
        aria-label={control.label}
        className="strip-toggle"
      >
        <Icon aria-hidden weight="fill" className="size-3.5" />
      </button>
    </div>
  );
}
