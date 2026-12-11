"use client";

import { useEffect, useRef } from "react";
import { VARIANT_QUERY } from "@/components/starter-pack/StarterPackMount";
import { easeToward, foilOffset, pointerTilt, tiltAngle } from "@/lib/holo";

/** The tilt stops easing, and the frame loop with it, once it is this close to the pointer. */
const SETTLED = 0.001;
/** The longest step one frame may take, in seconds, so a stalled tab does not jump. */
const MAX_DT = 0.05;
const REDUCE = "(prefers-reduced-motion: reduce)";
/** Where the starter pack badge hangs in this cell instead: the hologram is hidden there (app/globals.css). */
const BADGE = VARIANT_QUERY.hang;
/** Below the desktop grid the foil drifts on its own (CSS) instead of following a pointer. */
const PHONE = "(max-width: 1023px)";

/**
 * The Get in touch cell's grainy hologram: the badge's foil recipe, baked soft
 * (public/home/holo-soft.webp, so no live blur), under two grain layers. It
 * fills its cell's padding box, so the grid lines stay on top, and it keeps
 * its pastel colours in dark mode. The layers' sizes are CSS (the "Homepage
 * hologram" block in app/globals.css), so it is right before hydration and
 * under reduced motion.
 *
 * A pointer anywhere on the first screen (`[data-hero]`) tilts it: the foil
 * and the glint slide by `translate`, eased with lib/holo.ts. The frame loop
 * runs only while the tilt settles and writes only changed values. Under
 * reduced motion there are no listeners and no frames: it stays at rest.
 * From 1280px (the badge's query) it is hidden, the starter pack badge hangs
 * in the cell instead, and it has no listeners and no frames either. Below
 * 1024px it has none as well: the foil drifts by itself there (CSS), and
 * the cell above it is the phone's Get in touch link (GetInTouch.tsx).
 */
export default function Hologram() {
  const rootRef = useRef<HTMLDivElement>(null);
  const foilRef = useRef<HTMLImageElement>(null);
  const glintRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const foil = foilRef.current;
    const glint = glintRef.current;
    const hero = root?.closest<HTMLElement>("[data-hero]");
    if (!root || !foil || !glint || !hero) return;

    const reduce = matchMedia(REDUCE);
    const badge = matchMedia(BADGE);
    const phone = matchMedia(PHONE);
    let w = 0;
    let h = 0;
    let tx = 0;
    let ty = 0;
    let x = 0;
    let y = 0;
    let pointer: { clientX: number; clientY: number } | null = null;
    let frame = 0;
    let then = 0;
    let foilAt = "";
    let glintAt = "";

    const paint = () => {
      const o = foilOffset(tiltAngle(0, x, y), y, { reach: Math.max(w, h), glintGain: 0.9 * w, glintReach: w });
      const f = `${o.x.toFixed(1)}px ${o.y.toFixed(1)}px`;
      if (f !== foilAt) {
        foilAt = f;
        foil.style.translate = f;
      }
      const g = `${o.glint.toFixed(1)}px`;
      if (g !== glintAt) {
        glintAt = g;
        glint.style.translate = g;
      }
    };

    const step = (now: number) => {
      if (pointer) {
        const t = pointerTilt(pointer.clientX, pointer.clientY, hero.getBoundingClientRect());
        tx = t.x;
        ty = t.y;
        pointer = null;
      }
      const dt = then ? Math.min((now - then) / 1000, MAX_DT) : 1 / 60;
      then = now;
      x = easeToward(x, tx, dt);
      y = easeToward(y, ty, dt);
      const settled = Math.abs(tx - x) + Math.abs(ty - y) <= SETTLED;
      if (settled) {
        x = tx;
        y = ty;
      }
      paint();
      frame = settled ? 0 : requestAnimationFrame(step);
      if (!frame) then = 0;
    };
    const kick = () => {
      if (!frame) frame = requestAnimationFrame(step);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      pointer = { clientX: e.clientX, clientY: e.clientY };
      kick();
    };
    const onLeave = () => {
      pointer = null;
      tx = 0;
      ty = 0;
      kick();
    };
    const sizes = new ResizeObserver(() => {
      w = root.clientWidth;
      h = root.clientHeight;
      paint();
    });

    let on = false;
    const sync = () => {
      const live = !reduce.matches && !badge.matches && !phone.matches;
      if (on === live) return;
      on = live;
      if (on) {
        hero.addEventListener("pointermove", onMove, { passive: true });
        hero.addEventListener("pointerleave", onLeave, { passive: true });
        sizes.observe(root);
        return;
      }
      hero.removeEventListener("pointermove", onMove);
      hero.removeEventListener("pointerleave", onLeave);
      sizes.disconnect();
      cancelAnimationFrame(frame);
      frame = 0;
      then = 0;
      pointer = null;
      tx = ty = x = y = 0;
      foilAt = glintAt = "";
      foil.style.translate = "";
      glint.style.translate = "";
    };

    sync();
    reduce.addEventListener("change", sync);
    badge.addEventListener("change", sync);
    phone.addEventListener("change", sync);
    return () => {
      reduce.removeEventListener("change", sync);
      badge.removeEventListener("change", sync);
      phone.removeEventListener("change", sync);
      hero.removeEventListener("pointermove", onMove);
      hero.removeEventListener("pointerleave", onLeave);
      sizes.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div ref={rootRef} aria-hidden className="home-holo">
      {/* eslint-disable-next-line @next/next/no-img-element -- a 2.7KB pre-blurred WebP stretched by CSS; next/image adds nothing here */}
      <img ref={foilRef} className="home-holo-foil" src="/home/holo-soft.webp" alt="" draggable={false} decoding="async" />
      <span ref={glintRef} className="home-holo-glint" />
      <span className="home-holo-tint" />
      <span className="holo-grain" />
      <span className="holo-grain-fine" />
    </div>
  );
}
