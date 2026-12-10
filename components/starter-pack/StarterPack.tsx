"use client";

import { useLayoutEffect, useMemo, useState } from "react";
import { LANYARD } from "@/lib/starter-pack/lanyard";
import { layout, type BadgeCell, type Variant } from "@/lib/starter-pack/layout";
import Card from "./Card";
import Lanyard from "./Lanyard";
import { primeClack } from "./clackSound";
import { useStarterPackSim } from "./useStarterPackSim";
import s from "./StarterPack.module.css";

export type { Variant } from "@/lib/starter-pack/layout";

/** The strap's length at rest, card units. */
const ROPE = LANYARD.segments * LANYARD.segLen;

/** The first screen's badge cell, which the card hangs in (components/home/Hero.tsx). */
const CELL_SELECTOR = "[data-badge-cell]";

type Box = { w: number; h: number };

/** Whole-pixel changes only, so sub-pixel jitter never re-anchors the strap. */
const same = <T extends Record<string, number>>(a: T | null, b: T) =>
  a !== null && Object.keys(b).every((k) => Math.abs(a[k] - b[k]) < 1);

/**
 * The starter pack badge on its strap. Client only (loaded with
 * `ssr: false`). Its root covers the hero; edit the contents in
 * lib/starter-pack/config.ts.
 */
export default function StarterPack({ variant }: { variant: Variant }) {
  // Null until the box is measured: the card does not start (or draw) until
  // it knows its real size, so the first frames can't jump to a new anchor.
  const [box, setBox] = useState<Box | null>(null);
  const [cell, setCell] = useState<BadgeCell | null>(null);
  const [shipped, setShippedState] = useState(false);
  const ready = box !== null;

  const { scale, w, h, anchorX, anchorY } = useMemo(
    () => layout(variant, cell, ROPE, box ?? { w: 375, h: 640 }),
    [variant, cell, box],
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

  // Layout effect: measure the root (the hero's box) and the badge cell
  // before the first paint, so the card never hangs from a guessed size. Both
  // are watched too: the first screen's height follows the viewport, and the
  // cell's edges follow the grid's columns.
  useLayoutEffect(() => {
    const cellEl = document.querySelector(CELL_SELECTOR);
    const onResize = () => {
      const root = rootRef.current;
      const nextBox = root ? { w: root.clientWidth, h: root.clientHeight } : { w: window.innerWidth, h: window.innerHeight };
      setBox((prev) => (same(prev, nextBox) ? prev : nextBox));
      if (!root || !cellEl) return;
      const r = cellEl.getBoundingClientRect();
      const o = root.getBoundingClientRect();
      const next = { left: r.left - o.left, right: r.right - o.left, base: r.bottom - o.top };
      setCell((prev) => (same(prev, next) ? prev : next));
    };
    onResize();
    window.addEventListener("resize", onResize);
    const observer = new ResizeObserver(onResize);
    if (cellEl) observer.observe(cellEl);
    if (rootRef.current) observer.observe(rootRef.current);
    return () => {
      window.removeEventListener("resize", onResize);
      observer.disconnect();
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
