"use client";

import { useCallback, useEffect, useRef, type RefObject } from "react";
import { frameGravity, poke, type Ball } from "@/lib/starter-pack/bubbles";
import { starterPack } from "@/lib/starter-pack/config";
import {
  breeze,
  CALM,
  LANYARD,
  CALM_TARGET,
  armAngle,
  carryLanyard,
  cardPose,
  createLanyard,
  ENTRANCE,
  entranceY,
  setAnchor,
  stepLanyard,
  toLocal,
  type LanyardState,
  type Vec,
} from "@/lib/starter-pack/lanyard";
import { easeToward, foilMoved, foilShift, pointerTilt } from "@/lib/starter-pack/holo";
import { HOLE, WINDOW } from "@/lib/starter-pack/layout";
import { createFrameClock, STEP } from "@/lib/starter-pack/loop";
import { closeTray, createTray, openTray, settleTray, stepTray } from "@/lib/starter-pack/tray";
import { playClack, primeClack } from "./clackSound";

const DEFS = starterPack.bubbles.map((b) => ({ id: b.id, r: b.r }));
/** How far (card px) the card starts off-centre. Zero: the drop and the breeze give it all the swing it needs. */
const OPENING_SWING = 0;
const TILT = { y: -14, x: 4, rangeY: 24, rangeX: 12 };

export type SimRefs = {
  root: RefObject<HTMLDivElement | null>;
  world: RefObject<HTMLDivElement | null>;
  hang: RefObject<HTMLDivElement | null>;
  tilt: RefObject<HTMLElement | null>;
  balls: RefObject<HTMLDivElement | null>;
  edge: RefObject<SVGPathElement | null>;
  fill: RefObject<SVGPathElement | null>;
  stitch: RefObject<SVGPathElement | null>;
  clip: RefObject<SVGGElement | null>;
};

export type Sim = SimRefs & {
  /** Opens the window (the bubbles drop in) or closes it (they fall out). Stable; a no-op until the card runs. */
  setShipped: (open: boolean) => void;
};

/**
 * Runs the lanyard and the bubbles in one requestAnimationFrame loop and
 * writes transforms straight to the DOM (never React state). The card never
 * settles (a breeze keeps it dangling), so the loop runs whenever the card is
 * on screen and the tab is visible, and stops when it is off screen, in a
 * hidden tab, or under reduced motion. The physics steps allocate nothing.
 */
/** `segLen` is the strap's segment length (layout), so its rope reaches the card's rest place. `bounds` is the world size: a drag can never pull the card outside it. */
export function useStarterPackSim(
  scale: number,
  anchor: Vec,
  segLen: number,
  bounds: { w: number; h: number },
  ready: boolean,
): Sim {
  const root = useRef<HTMLDivElement>(null);
  const world = useRef<HTMLDivElement>(null);
  const hang = useRef<HTMLDivElement>(null);
  const tilt = useRef<HTMLElement>(null);
  const balls = useRef<HTMLDivElement>(null);
  const edge = useRef<SVGPathElement>(null);
  const fill = useRef<SVGPathElement>(null);
  const stitch = useRef<SVGPathElement>(null);
  const clip = useRef<SVGGElement>(null);
  // Set by the running effect; a no-op before it starts and after it stops.
  const shippedImpl = useRef<(open: boolean) => void>(() => {});
  const setShipped = useCallback((open: boolean) => shippedImpl.current(open), []);
  const { x: ax, y: ay } = anchor;
  // The anchor moves on resize; the running simulation follows it without restarting.
  const anchorRef = useRef<Vec>({ x: ax, y: ay });
  const boundsRef = useRef(bounds);
  // Read live, so a resize that changes the scale never restarts the simulation.
  const scaleRef = useRef(scale);
  useEffect(() => {
    scaleRef.current = scale;
  }, [scale]);
  useEffect(() => {
    boundsRef.current = bounds;
  }, [bounds]);
  // `entering`: the drop-in carries the rig to anchorRef itself, so a resize must not move the anchor under it.
  const live = useRef<{ lanyard: LanyardState | null; wake: () => void; entering: boolean }>({
    lanyard: null,
    wake: () => {},
    entering: false,
  });
  // The strap's physics for the current segment length, built only when it changes (the frame allocates nothing).
  const strapRef = useRef({ segLen, run: { ...LANYARD, segLen }, calm: { ...CALM, segLen } });
  useEffect(() => {
    anchorRef.current = { x: ax, y: ay };
    const lanyard = live.current.lanyard;
    if (lanyard) {
      if (strapRef.current.segLen !== segLen) {
        // A different length cannot be reached by moving the anchor (the strap would stretch or slam):
        // hang a fresh strap at rest from where the anchor is now (mid-drop, the entrance carries on from there).
        strapRef.current = { segLen, run: { ...LANYARD, segLen }, calm: { ...CALM, segLen } };
        const from = live.current.entering ? lanyard.anchor : { x: ax, y: ay };
        Object.assign(lanyard, createLanyard(from, 0, strapRef.current.run));
      } else if (!live.current.entering) {
        setAnchor(lanyard, { x: ax, y: ay });
      }
      live.current.wake();
    } else if (strapRef.current.segLen !== segLen) {
      strapRef.current = { segLen, run: { ...LANYARD, segLen }, calm: { ...CALM, segLen } };
    }
  }, [ax, ay, segLen]);

  useEffect(() => {
    const rootEl = root.current;
    const worldEl = world.current;
    const hangEl = hang.current;
    const tiltEl = tilt.current;
    const host = balls.current;
    const edgeEl = edge.current;
    const fillEl = fill.current;
    const stitchEl = stitch.current;
    const clipEl = clip.current;
    if (!ready || !rootEl || !worldEl || !hangEl || !tiltEl || !host || !edgeEl || !fillEl || !stitchEl || !clipEl) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const finePointer = window.matchMedia("(pointer: fine)");
    const ballEls: { id: string; el: HTMLElement }[] = [];
    host.querySelectorAll<HTMLElement>("[data-ball]").forEach((el) => ballEls.push({ id: el.dataset.ball ?? "", el }));
    // The strip's foils and glint slide with the swing and the mouse tilt (transforms only).
    const foilEls = Array.from(tiltEl.querySelectorAll<HTMLElement>("[data-foil]"));
    const glintEl = tiltEl.querySelector<HTMLElement>("[data-glint]");
    // The foil's tilt: the pointer's offsets from the badge's own centre
    // (-0.5 to 0.5; zero when it leaves), eased in by the frame loop so it
    // never jumps when the pointer enters or leaves.
    let tiltX = 0;
    let tiltY = 0;
    let tiltTargetX = 0;
    let tiltTargetY = 0;

    const start = anchorRef.current;
    // Starts above the page: the anchor drops in on first view and the card follows it down.
    let lanyard: LanyardState = createLanyard({ x: start.x, y: start.y - ENTRANCE.drop }, OPENING_SWING, strapRef.current.run);
    let entered = false;
    let entranceT = 0;
    let simT = 0;
    // The window's bubbles; its box has no position, the balls host sits at the window's top left.
    const tray = createTray({ w: WINDOW.w, h: WINDOW.h });
    let drag: Vec | null = null;
    // The pointer, or keyboard focus, is on a link or the toggle (CALM_TARGET):
    // the breeze stops and the badge steadies so they can be clicked.
    let pointerOnControl = false;
    let focusOnControl = false;
    let grab: Vec = { x: 0, y: 0 };
    let rect: DOMRect | null = null;
    let onScreen = false;
    let raf = 0;
    const clock = createFrameClock();

    const settleNow = () => {
      // Reduced motion: hang straight, and the bubbles at rest if shown, gone if not.
      lanyard = createLanyard(anchorRef.current, 0, strapRef.current.run);
      entered = true;
      live.current.lanyard = lanyard;
      live.current.entering = false;
      settleTray(tray, DEFS);
    };

    // The foil's last written shift; NaN so the first draw always writes.
    const lastFoil = { x: NaN, y: NaN, glint: NaN };
    // Last values written for each bubble on show; no record while it is hidden.
    const drawn = new Map<string, { x: number; y: number; a: number; q: number }>();
    // The strap's SVG covers only a padded box around the strap, not the whole
    // world, so each frame repaints a strip instead of a screenful. The box is
    // refitted only when the strap (or the clip drawn around its
    // end, which reaches about 34px out) comes within MARGIN of its edge; a bigger PAD
    // refits less but repaints more area every frame, so keep it tight. It is
    // placed with a transform; only a change of size costs a layout.
    const svgEl = edgeEl.ownerSVGElement;
    const PAD = 80;
    const MARGIN = 36;
    // The strap is pinned at the page's top edge (layout: anchorY 0), so it
    // swings from there. Above the anchor it is drawn straight up to here
    // (card units, above the hero, which clips it), so the round cap never
    // shows; nothing straight is drawn below the anchor. Drawing only.
    const STRAP_TOP = -40;
    let box = { x: 0, y: 0, w: 0, h: 0 };
    const fitRope = (c: Vec) => {
      if (!svgEl) return;
      let x0 = c.x, y0 = Math.min(c.y, STRAP_TOP), x1 = c.x, y1 = c.y;
      for (const q of lanyard.points) {
        if (q.x < x0) x0 = q.x;
        if (q.y < y0) y0 = q.y;
        if (q.x > x1) x1 = q.x;
        if (q.y > y1) y1 = q.y;
      }
      const inside =
        box.w > 0 && x0 >= box.x + MARGIN && y0 >= box.y + MARGIN && x1 <= box.x + box.w - MARGIN && y1 <= box.y + box.h - MARGIN;
      if (inside) return;
      const w = Math.ceil(x1 - x0 + PAD * 2);
      const h = Math.ceil(y1 - y0 + PAD * 2);
      if (w !== box.w || h !== box.h) {
        svgEl.style.width = `${w}px`;
        svgEl.style.height = `${h}px`;
      }
      box = { x: x0 - PAD, y: y0 - PAD, w, h };
      // translateZ(0) keeps the strap on its own layer above the card in WebKit.
      svgEl.style.transform = `translate(${box.x}px, ${box.y}px) translateZ(0)`;
      svgEl.setAttribute("viewBox", `${box.x} ${box.y} ${box.w} ${box.h}`);
    };

    const draw = () => {
      const { clip: c, angle } = cardPose(lanyard);
      hangEl.style.transform = `translate(${c.x - HOLE.x}px, ${c.y - HOLE.y}px) rotate(${angle}rad)`;
      hangEl.style.visibility = "visible";
      const shift = foilShift(angle, tiltX, tiltY);
      if (foilMoved(lastFoil, shift)) {
        const t = `translate3d(${shift.x}px, ${shift.y}px, 0)`;
        for (const el of foilEls) el.style.transform = t;
        if (glintEl) glintEl.style.transform = `translate3d(${shift.glint}px, 0, 0)`;
        lastFoil.x = shift.x;
        lastFoil.y = shift.y;
        lastFoil.glint = shift.glint;
      }
      const p = lanyard.points;
      let d = `M${p[0].x} ${Math.min(p[0].y, STRAP_TOP)} L${p[0].x} ${p[0].y}`;
      for (let i = 1; i < p.length - 1; i++) {
        d += ` Q${p[i].x} ${p[i].y} ${(p[i].x + p[i + 1].x) / 2} ${(p[i].y + p[i + 1].y) / 2}`;
      }
      // The strap ends at the top of the clip's body.
      d += ` L${c.x} ${c.y - 30}`;
      edgeEl.setAttribute("d", d);
      fillEl.setAttribute("d", d);
      stitchEl.setAttribute("d", d);
      fitRope(c);
      clipEl.setAttribute("transform", `translate(${c.x} ${c.y}) rotate(${(angle * 180) / Math.PI})`);
      for (const { id, el } of ballEls) {
        // At most eight of each: a plain search allocates nothing.
        let b: Ball | null = null;
        for (const x of tray.balls) {
          if (x.id === id) {
            b = x;
            break;
          }
        }
        if (!b) {
          // Not in the window (closed, or fallen out): hidden until it drops in again.
          if (drawn.delete(id)) el.style.visibility = "hidden";
          continue;
        }
        // Most frames the bubbles sit still while the card sways: skip writes
        // that would change nothing, so the browser has nothing to redo.
        let last = drawn.get(id);
        if (!last) {
          last = { x: NaN, y: NaN, a: NaN, q: 1 };
          drawn.set(id, last);
          el.style.visibility = "visible";
        }
        if (Math.abs(last.x - b.x) < 0.05 && Math.abs(last.y - b.y) < 0.05 && Math.abs(last.a - b.angle) < 0.002 && b.squash < 0.002 && last.q < 0.002) continue;
        const q = b.squash * 0.22;
        el.style.transform = `translate(${b.x - b.r}px, ${b.y - b.r}px) scale(${1 + q}, ${1 - q})`;
        (el.firstElementChild as HTMLElement | null)?.style.setProperty("transform", `rotate(${b.angle}rad)`);
        // Reuse the one record per bubble: no allocation in the frame.
        last.x = b.x;
        last.y = b.y;
        last.a = b.angle;
        last.q = b.squash;
      }
    };

    const frame = (t: number) => {
      raf = 0;
      const steps = clock.tick(t);
      let loudest = 0;
      for (let i = 0; i < steps; i++) {
        simT += STEP;
        if (!entered) {
          entranceT += STEP;
          // Carry the whole rig, not just the anchor, so the strap never stretches or slams.
          const a = anchorRef.current;
          carryLanyard(lanyard, a.x - lanyard.anchor.x, entranceY(entranceT, a.y) - lanyard.anchor.y, STEP);
          if (entranceT >= ENTRANCE.seconds) {
            entered = true;
            live.current.entering = false;
          }
        }
        // Held cards stay where the hand puts them; a pointer or focus on a
        // link or the toggle steadies it (so they can be clicked); otherwise
        // the breeze keeps it dangling, and a released throw swings freely.
        const calm = (pointerOnControl || focusOnControl) && !drag;
        stepLanyard(lanyard, STEP, drag, calm ? strapRef.current.calm : strapRef.current.run, drag || calm ? 0 : breeze(simT));
        const hits = stepTray(tray, STEP, frameGravity(armAngle(lanyard), lanyard.acc));
        for (const v of hits) loudest = Math.max(loudest, v);
      }
      // One clack per frame at most: the hardest hit in it.
      if (loudest > 0) playClack(loudest);
      tiltX = easeToward(tiltX, tiltTargetX, steps * STEP);
      tiltY = easeToward(tiltY, tiltTargetY, steps * STEP);
      draw();
      // Never sleeps while seen: it dangles. Stops only off screen, in a hidden tab, or under reduced motion.
      if (onScreen && document.visibilityState === "visible" && !reduce.matches) {
        raf = requestAnimationFrame(frame);
      }
    };

    const schedule = () => {
      if (raf || !onScreen || document.visibilityState !== "visible" || reduce.matches) return;
      clock.wake(performance.now());
      raf = requestAnimationFrame(frame);
    };

    const local = (e: PointerEvent): Vec => {
      rect = rect ?? worldEl.getBoundingClientRect();
      return toLocal({ x: e.clientX, y: e.clientY }, rect, scaleRef.current);
    };

    const onDown = (e: PointerEvent) => {
      const target = e.target as Element;
      // The button toggles the window and the social links open; neither press is a drag nor a poke.
      if (target.closest("[data-tray-button], [data-card-link]")) return;
      // Main button or a touch only: a right-click must not start a drag
      // whose release goes to the context menu.
      if (e.button !== 0) return;
      // Every press (and release) unlocks sound; nothing sounds before the first.
      primeClack();
      const ballEl = target.closest<HTMLElement>("[data-ball]");
      e.preventDefault();
      if (ballEl) {
        const b = tray.balls.find((x) => x.id === ballEl.dataset.ball);
        if (!b || reduce.matches) return;
        poke(b);
        schedule();
        return;
      }
      if (reduce.matches) return;
      rect = worldEl.getBoundingClientRect();
      const p = local(e);
      grab = { x: lanyard.arm.x - p.x, y: lanyard.arm.y - p.y };
      drag = { x: lanyard.arm.x, y: lanyard.arm.y };
      hangEl.setPointerCapture(e.pointerId);
      hangEl.dataset.dragging = "true";
      schedule();
    };
    const onMove = (e: PointerEvent) => {
      if (!drag) return;
      const p = local(e);
      const b = boundsRef.current;
      drag = { x: Math.min(b.w, Math.max(0, p.x + grab.x)), y: Math.min(b.h, Math.max(0, p.y + grab.y)) };
      schedule();
    };
    const onUp = () => {
      primeClack();
      drag = null;
      rect = null;
      delete hangEl.dataset.dragging;
      schedule();
    };

    const onTilt = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || !finePointer.matches || reduce.matches) return;
      const r = rootEl.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      // The foil follows the badge itself; the frame loop eases toward it.
      const t = pointerTilt(e.clientX, e.clientY, tiltEl.getBoundingClientRect());
      tiltTargetX = t.x;
      tiltTargetY = t.y;
      tiltEl.style.transform = `rotateY(${TILT.y + x * TILT.rangeY}deg) rotateX(${TILT.x - y * TILT.rangeX}deg)`;
    };
    const onTiltEnd = () => {
      tiltTargetX = 0;
      tiltTargetY = 0;
      tiltEl.style.transform = "";
    };

    // Whether `el` is one of this badge's controls.
    const isControl = (el: EventTarget | null) =>
      el instanceof Element && hangEl.contains(el) && el.closest(CALM_TARGET) !== null;
    const onOver = (e: PointerEvent) => {
      pointerOnControl = isControl(e.target);
    };
    const onOut = (e: PointerEvent) => {
      pointerOnControl = isControl(e.relatedTarget);
    };
    const onFocusIn = (e: FocusEvent) => {
      focusOnControl = isControl(e.target);
    };
    const onFocusOut = (e: FocusEvent) => {
      focusOnControl = isControl(e.relatedTarget);
    };
    const cancel = (e: Event) => e.preventDefault();
    const onVisibility = () => schedule();
    const onReduce = () => {
      if (reduce.matches) {
        cancelAnimationFrame(raf);
        raf = 0;
        drag = null;
        settleNow();
        draw();
      } else {
        schedule();
      }
    };

    const io = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      schedule();
    });

    if (reduce.matches) settleNow();
    // Under reduced motion nothing steps, so a moved anchor must re-hang the card at once.
    const follow = () => {
      if (reduce.matches) {
        settleNow();
        draw();
      } else {
        schedule();
      }
    };
    live.current = { lanyard, wake: follow, entering: !entered };
    shippedImpl.current = (open) => {
      if (open) openTray(tray, DEFS);
      else closeTray(tray);
      if (reduce.matches) {
        // No drop and no fall: shown or hidden in place, at rest.
        settleTray(tray, DEFS);
        draw();
      } else {
        schedule();
      }
    };
    draw();
    io.observe(rootEl);
    hangEl.addEventListener("pointerover", onOver);
    hangEl.addEventListener("pointerout", onOut);
    hangEl.addEventListener("focusin", onFocusIn);
    hangEl.addEventListener("focusout", onFocusOut);
    hangEl.addEventListener("pointerdown", onDown);
    hangEl.addEventListener("pointermove", onMove);
    hangEl.addEventListener("pointerup", onUp);
    hangEl.addEventListener("pointercancel", onUp);
    // Capture can be taken away (a system gesture, a menu): always let go then.
    hangEl.addEventListener("lostpointercapture", onUp);
    rootEl.addEventListener("pointermove", onTilt);
    rootEl.addEventListener("pointerleave", onTiltEnd);
    rootEl.addEventListener("selectstart", cancel);
    rootEl.addEventListener("dragstart", cancel);
    document.addEventListener("visibilitychange", onVisibility);
    reduce.addEventListener("change", onReduce);

    return () => {
      live.current = { lanyard: null, wake: () => {}, entering: false };
      shippedImpl.current = () => {};
      cancelAnimationFrame(raf);
      io.disconnect();
      hangEl.removeEventListener("pointerover", onOver);
      hangEl.removeEventListener("pointerout", onOut);
      hangEl.removeEventListener("focusin", onFocusIn);
      hangEl.removeEventListener("focusout", onFocusOut);
      hangEl.removeEventListener("pointerdown", onDown);
      hangEl.removeEventListener("pointermove", onMove);
      hangEl.removeEventListener("pointerup", onUp);
      hangEl.removeEventListener("pointercancel", onUp);
      hangEl.removeEventListener("lostpointercapture", onUp);
      rootEl.removeEventListener("pointermove", onTilt);
      rootEl.removeEventListener("pointerleave", onTiltEnd);
      rootEl.removeEventListener("selectstart", cancel);
      rootEl.removeEventListener("dragstart", cancel);
      document.removeEventListener("visibilitychange", onVisibility);
      reduce.removeEventListener("change", onReduce);
    };
  }, [ready]);

  return { root, world, hang, tilt, balls, edge, fill, stitch, clip, setShipped };
}
