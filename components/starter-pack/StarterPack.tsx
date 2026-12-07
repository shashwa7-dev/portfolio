"use client";

import { useLayoutEffect, useMemo, useState } from "react";
import { LANYARD } from "@/lib/starter-pack/lanyard";
import { layout, type HeroLine, type Variant } from "@/lib/starter-pack/layout";
import Card from "./Card";
import Lanyard from "./Lanyard";
import { primeClack } from "./clackSound";
import { useStarterPackSim } from "./useStarterPackSim";
import s from "./StarterPack.module.css";

export type { Variant } from "@/lib/starter-pack/layout";

/** The strap's length at rest, card units. */
const ROPE = LANYARD.segments * LANYARD.segLen;

/** The hero's big headline, which the card's bottom rests on (About.tsx). */
const LINE_SELECTOR = "[data-badge-line]";

/** The hero column's width: `--measure` in app/globals.css (never hard-coded). */
function measure(): number {
  const v = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--measure"));
  return Number.isFinite(v) ? v : 760;
}

/**
 * The starter pack badge on its strap. Client only (loaded with
 * `ssr: false`). Edit the contents in lib/starter-pack/config.ts.
 */
export default function StarterPack({ variant }: { variant: Variant }) {
  // Null until the box is measured: the card does not start (or draw) until
  // it knows its real size, so the first frames can't jump to a new anchor.
  const [width, setWidth] = useState<number | null>(null);
  const [line, setLine] = useState<HeroLine | null>(null);
  const [shipped, setShippedState] = useState(false);
  const ready = width !== null;

  const { scale, w, h, anchorX, anchorY } = useMemo(
    () => layout(variant, width ?? 375, measure(), line, ROPE),
    [variant, width, line],
  );
  const anchor = useMemo(() => ({ x: anchorX, y: anchorY }), [anchorX, anchorY]);
  const bounds = useMemo(() => ({ w, h }), [w, h]);
  const {
    root: rootRef,
    world: worldRef,
    hang: hangRef,
    tilt: tiltRef,
    balls: ballsRef,
    edge: edgeRef,
    fill: fillRef,
    stitch: stitchRef,
    clip: clipRef,
    setShipped,
  } = useStarterPackSim(scale, anchor, bounds, ready);

  // Layout effect: measure the real box and the headline before the first
  // paint, so the card never hangs from the window's width when its box is
  // narrower. The headline is watched too: a late web font or the cycling
  // phrase can rewrap it, and the card's bottom follows its bottom.
  useLayoutEffect(() => {
    const lineEl = document.querySelector(LINE_SELECTOR);
    const onResize = () => {
      const root = rootRef.current;
      setWidth(root?.clientWidth ?? window.innerWidth);
      if (!root || !lineEl) return;
      const r = lineEl.getBoundingClientRect();
      const top = root.getBoundingClientRect().top;
      const next = { top: r.top - top, bottom: r.bottom - top };
      // Whole-pixel changes only, so sub-pixel jitter never re-anchors the strap.
      setLine((prev) =>
        prev && Math.abs(prev.top - next.top) < 1 && Math.abs(prev.bottom - next.bottom) < 1 ? prev : next,
      );
    };
    onResize();
    window.addEventListener("resize", onResize);
    const observer = lineEl ? new ResizeObserver(onResize) : null;
    if (lineEl) observer?.observe(lineEl);
    return () => {
      window.removeEventListener("resize", onResize);
      observer?.disconnect();
    };
  }, [rootRef]);

  const onToggle = () => {
    const next = !shipped;
    setShippedState(next);
    setShipped(next);
    // The button's press never reaches the hook's pointerdown, which primes the sound for every other press.
    primeClack();
  };

  return (
    <div ref={rootRef} className={s.root}>
      {ready && (
        <div ref={worldRef} className={s.world} style={{ width: w, height: h, transform: `scale(${scale})` }}>
          <div ref={hangRef} className={s.hang} style={{ visibility: "hidden" }}>
            <Card tiltRef={tiltRef} ballsRef={ballsRef} shipped={shipped} onToggle={onToggle} />
          </div>
          <Lanyard edgeRef={edgeRef} fillRef={fillRef} stitchRef={stitchRef} clipRef={clipRef} />
        </div>
      )}
    </div>
  );
}
