"use client";

import { useLayoutEffect, useMemo, useState } from "react";
import { layout, type Variant } from "@/lib/starter-pack/layout";
import Card from "./Card";
import Lanyard from "./Lanyard";
import { primeClack } from "./clackSound";
import { useStarterPackSim } from "./useStarterPackSim";
import s from "./StarterPack.module.css";

export type { Variant } from "@/lib/starter-pack/layout";

/** The strap comes down from above the screen's top edge. */
const ANCHOR_Y = -40;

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
  const [shipped, setShippedState] = useState(false);
  const ready = width !== null;

  const { scale, w, h, anchorX } = useMemo(() => layout(variant, width ?? 375, measure()), [variant, width]);
  const anchor = useMemo(() => ({ x: anchorX, y: ANCHOR_Y }), [anchorX]);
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

  // Layout effect: measure the real box before the first paint, so the card
  // never hangs from the window's width when its box is narrower.
  useLayoutEffect(() => {
    const onResize = () => setWidth(rootRef.current?.clientWidth ?? window.innerWidth);
    onResize();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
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
