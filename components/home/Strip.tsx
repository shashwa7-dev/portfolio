"use client";

import { useState, type CSSProperties } from "react";
import { STRIP_PHRASES } from "@/lib/homepage/content";
import { contactEmail } from "@/lib/siteLinks";
import { tickerControl } from "@/lib/ticker";

/**
 * One run of the phrases is about 68 characters of Doto, each 0.6em of advance plus 0.02em of tracking (0.62em), plus
 * three stars, so about 47em wide. The -50% drift is only seamless if one
 * sequence covers the whole strip and the fade it starts past. The words are
 * 0.0525 x 0.48 of the hero's height (since the strip was halved,
 * 2026-12-12), so the run is narrowest on the shortest hero: 640px tall,
 * 16px words, a 760px run, and the strip is at most the 1600px sheet plus
 * its fade (`--strip-fade`). Three runs, 2280px, cover it; phones (13.4px words at k,
 * 632px a run, under 500px wide) are covered by one. The track hands the
 * count to CSS, which stretches the loop by it, so `--duration-strip` stays
 * the time for one run (75s, about 14px/s on any desktop screen).
 */
const REPEATS = 3;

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
 * Hover pauses it, and the strip itself is an invisible button that pauses
 * it for touch and keyboard (WCAG 2.2.2): no icon, the whole strip. Under
 * reduced motion it stands still on one run, the repeats and the button go,
 * and phrases that do not fit on the line are dropped whole. Without
 * JavaScript the button cannot work, so the strip takes the same still
 * (`body:has(.no-script)` in app/globals.css).
 */
export default function Strip() {
  const [paused, setPaused] = useState(false);
  const control = tickerControl(paused);
  return (
    <div className="strip" data-paused={paused || undefined}>
      <div className="strip-track" style={{ "--strip-repeats": REPEATS } as CSSProperties}>
        <Sequence />
        <Sequence copy />
      </div>
      {/* The whole strip is the button: no icon (Shashwat, 2026-12-12). */}
      <button type="button" onClick={() => setPaused((p) => !p)} aria-label={control.label} className="strip-toggle" />
    </div>
  );
}
