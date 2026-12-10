"use client";

import { useState } from "react";
import { Pause, Play } from "@phosphor-icons/react/ssr";
import { STRIP_PHRASES } from "@/lib/homepage/content";
import { contactEmail } from "@/lib/siteLinks";
import { tickerControl } from "@/lib/ticker";

function Sequence({ copy }: { copy?: boolean }) {
  return (
    <ul aria-hidden={copy || undefined} data-strip-copy={copy ? "" : undefined} className="strip-seq">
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

/**
 * The band at the foot of the first screen: availability, focus, place and
 * address, drifting slowly. The sequence is rendered twice so the -50% loop
 * has no seam; the copy is hidden from assistive tech. Hover pauses it, and
 * the button pauses it for touch and keyboard (WCAG 2.2.2). Under reduced
 * motion it stands still, the copy and the button go, and it wraps.
 */
export default function Strip() {
  const [paused, setPaused] = useState(false);
  const control = tickerControl(paused);
  const Icon = control.icon === "pause" ? Pause : Play;
  return (
    <div className="strip" data-paused={paused || undefined}>
      <div className="strip-track">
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
