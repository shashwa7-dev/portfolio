"use client";

import { useState, type CSSProperties } from "react";
import { Pause, Play } from "@phosphor-icons/react/ssr";
import { STRIP_PHRASES } from "@/lib/homepage/content";
import { contactEmail } from "@/lib/siteLinks";
import { tickerControl } from "@/lib/ticker";

/**
 * One run of the phrases is about 845px wide at desktop sizes, and the -50%
 * drift is only seamless if one sequence covers the whole strip, so each
 * sequence repeats the run: four times covers screens up to about 3380px.
 * The track hands the count to CSS, which stretches the loop by it, so
 * `--duration-strip` stays the time for one run and the speed never changes.
 */
const REPEATS = 4;

function Phrases({ repeat }: { repeat?: boolean }) {
  return (
    <ul aria-hidden={repeat || undefined} data-strip-repeat={repeat ? "" : undefined} className="strip-set">
      {STRIP_PHRASES.map((phrase) => (
        <li key={phrase} className="text-ui">
          {phrase}
          <span aria-hidden className="strip-sep">*</span>
        </li>
      ))}
      <li className="font-mono text-meta">
        {contactEmail}
        <span aria-hidden className="strip-sep">*</span>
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
