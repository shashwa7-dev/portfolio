"use client";

import { useState, type CSSProperties, type KeyboardEvent, type ReactNode, type Ref } from "react";
import { ArrowsHorizontal } from "@phosphor-icons/react/ssr";
import ProductMark from "@/components/common/ProductMark";
import { nudge } from "@/lib/caseStudies/text";
import type { TProductTag } from "@/lib/caseStudies/types";
import styles from "./CompareFrame.module.css";

/** The logo is for products only: a film's two frames have none. */
type TSide = Omit<TProductTag, "logo"> & { logo?: string; media: ReactNode };

/**
 * Two pictures in one frame with a handle that wipes between them. Each
 * side's `media` fills the frame; `children` sit on top (a play button).
 *
 * Each name sits on a progressive blur in its own top corner and belongs to
 * its side, so the handle wipes it along with the picture and it is never over
 * the other product's screen (CompareFrame.module.css).
 *
 * The handle is a native range input laid invisibly over the frame, so mouse,
 * touch, Home and End all come from the browser. It is 40px wider than the
 * frame with a 40px thumb, which makes the thumb's centre travel exactly from
 * edge to edge and stay under the drawn line. `touch-pan-y` leaves vertical
 * swipes to the page.
 */
export default function CompareFrame({
  title,
  left,
  right,
  shape,
  caption,
  ref,
  children,
}: {
  title: string;
  left: TSide;
  right: TSide;
  shape: { width: number; height: number };
  caption?: string;
  ref?: Ref<HTMLDivElement>;
  children?: ReactNode;
}) {
  const [at, setAt] = useState(50);
  const [held, setHeld] = useState(false);
  const shown = Math.round(at);

  // A finger never sets :active here, so the hold is tracked. The release is
  // caught on the window: it can land outside the frame.
  function onPointerDown() {
    const end = new AbortController();
    const release = () => {
      end.abort();
      setHeld(false);
    };
    setHeld(true);
    window.addEventListener("pointerup", release, { signal: end.signal });
    window.addEventListener("pointercancel", release, { signal: end.signal });
  }

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    const next = nudge(at, e.key);
    if (next === null) return;
    e.preventDefault();
    setAt(next);
  }

  return (
    <figure>
      <div
        ref={ref}
        data-held={held || undefined}
        style={{ aspectRatio: `${shape.width} / ${shape.height}`, "--at": `${at}%` } as CSSProperties}
        className={`relative overflow-hidden rounded-lg bg-muted ring-1 ring-border ${styles.frame}`}
      >
        <Side side={right} corner="right" />
        <Side side={left} corner="left" className="[clip-path:inset(0_calc(100%-var(--at))_0_0)]" />
        <input
          type="range"
          min={0}
          max={100}
          step={0.1}
          value={at}
          onChange={(e) => setAt(Number(e.target.value))}
          onKeyDown={onKeyDown}
          onPointerDown={onPointerDown}
          aria-label={`Compare ${title} in ${left.label} and ${right.label}`}
          aria-valuetext={`${shown}% ${left.label}, ${100 - shown}% ${right.label}`}
          className="peer absolute inset-y-0 -left-5 m-0 h-full w-[calc(100%+40px)] cursor-ew-resize touch-pan-y appearance-none opacity-0 [&::-moz-range-thumb]:size-10 [&::-moz-range-thumb]:border-0 [&::-webkit-slider-thumb]:size-10 [&::-webkit-slider-thumb]:appearance-none"
        />
        <span
          aria-hidden
          className="pointer-events-none absolute inset-y-0 left-(--at) w-0.5 -translate-x-1/2 bg-white shadow-sm"
        />
        <span
          aria-hidden
          className="pointer-events-none absolute top-1/2 left-(--at) grid size-9 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white text-black shadow-sm peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-signal"
        >
          <ArrowsHorizontal size={16} />
        </span>
        {children}
      </div>
      {caption && <figcaption className="mt-2 text-sm text-muted-foreground">{caption}</figcaption>}
    </figure>
  );
}

/** One side: its picture, the corner's blur layers, then its logo and name. */
function Side({ side, corner, className = "" }: { side: TSide; corner: "left" | "right"; className?: string }) {
  return (
    <div data-corner={corner} data-screen={side.screen} className={`absolute inset-0 ${styles.side} ${className}`}>
      {side.media}
      <div aria-hidden>
        {[0, 1, 2, 3].map((layer) => (
          <span key={layer} data-blur className={styles.blur} />
        ))}
      </div>
      <span className={`pointer-events-none flex items-center gap-2 text-sm font-medium ${styles.name}`}>
        {side.logo && <ProductMark src={side.logo} size={20} className="rounded-md" />}
        <span>{side.label}</span>
      </span>
    </div>
  );
}
