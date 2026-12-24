import { Stroke } from "./brush";
import { mix, newSeed } from "./colour";
import { drawMark, type TGround, type TMark } from "./marks";
import type { TPaintMode } from "./paints";
import { planToss, type TPiece } from "./toss";

type Parts = {
  canvas: HTMLCanvasElement;
  /** The bucket that follows the pointer while throwing. Its first child is the drawing that tips. */
  held: HTMLElement;
  colour: string;
  mode: TPaintMode;
  /** A stroke or a throw has begun, in this colour. */
  onPaint: (colour: string) => void;
  /** The held bucket is out of its row, or back. */
  onCarry: (carrying: boolean) => void;
};

export type TPainter = {
  setColour: (colour: string) => void;
  setMode: (mode: TPaintMode) => void;
  /** Paint jumps up in this bucket and falls back inside it. It never marks the canvas. */
  splash: (tin: HTMLElement, colour: string) => void;
  /** A press on a bucket in the row: dragged far enough, `onLift` runs and the bucket is in hand. */
  pickUp: (e: PointerEvent, onLift: () => void) => void;
  clear: () => void;
  destroy: () => void;
};

type Drop = { colour: string; x: number; y: number; vx: number; vy: number; radius: number; floor: number };
type Flying = TPiece & { began: number };

const GRAVITY = 2300;
/** A finger must go this far sideways (px) before it paints: up and down is a scroll. */
const SIDEWAYS = 8;
/** Where the hand holds the bucket, in its own px. */
const GRIP = { x: 38, y: 32 };
/** On touch the bucket is held above the finger, so it can be seen. */
const ABOVE_FINGER = 54;
const TIP_MS = 520;
/** How long the brush stays down in a bucket. */
const DIP_MS = 190;

/** Runs the closing painting. Only this file touches the canvas. */
export function startPainting({ canvas, held, onPaint, onCarry, ...start }: Parts): TPainter {
  const ctx = canvas.getContext("2d")!;
  // Finished paint lives here, so a frame only draws what is still moving.
  const dry = document.createElement("canvas");
  const dryCtx = dry.getContext("2d")!;
  const section = canvas.parentElement!;
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const stop = new AbortController();
  const listen = { signal: stop.signal };

  let { colour, mode } = start;
  let width = 0;
  let height = 0;
  let density = 1;
  let work: (Stroke | TMark)[] = [];
  let stroke: { line: Stroke; pointer: number; /** A touch that may still turn into a scroll. */ waiting: [number, number] | null } | null = null;
  let flying: Flying[] = [];
  let drops: Drop[] = [];
  let lastDrop = 0;
  let frame = 0;

  const brushSize = () => (width < 600 ? 30 : 46);
  const ground = (): TGround => ({ width, height, unit: brushSize() / 46 });
  const place = (e: PointerEvent): [number, number] => {
    const box = canvas.getBoundingClientRect();
    return [e.clientX - box.left, e.clientY - box.top];
  };
  const soon = () => {
    frame ||= requestAnimationFrame(draw);
  };
  const capture = (pointer: number) => {
    try {
      canvas.setPointerCapture(pointer);
    } catch {
      // The pointer is already up.
    }
  };

  /* ── Drawing ── */

  function draw(now: number) {
    frame = 0;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    // The mark that lands in this frame must be on `dry` before it is copied.
    settle(now);
    if (dry.width && dry.height) ctx.drawImage(dry, 0, 0);
    ctx.setTransform(density, 0, 0, density, 0, 0);
    stroke?.line.draw(ctx);
    for (const piece of flying) drawPiece(piece, (now - piece.began - piece.wait) / piece.duration);
    drawDrops(now);
    if (flying.length || drops.length) soon();
  }

  function settle(now: number) {
    flying = flying.filter((piece) => {
      if (now - piece.began - piece.wait < piece.duration) return true;
      if (piece.travel !== "blob") keep(piece.mark);
      return false;
    });
  }

  function keep(mark: TMark) {
    work.push(mark);
    drawMark(dryCtx, mark, ground());
  }

  function drawPiece(piece: TPiece, p: number) {
    if (p < 0) return;
    const on = ground();
    if (piece.travel === "grow") {
      const { mark } = piece;
      const grown = 1 - (1 - p) ** (mark.kind === "drip" ? 3 : 2);
      drawMark(ctx, mark, on, mark.kind === "splat" ? 0.45 + 0.6 * grown : grown);
      return;
    }
    const { from } = piece;
    const to = piece.travel === "blob" ? piece.to : { x: piece.mark.x * width, y: piece.mark.y * height };
    const eased = 1 - (1 - p) ** (piece.travel === "blob" ? 1.4 : 1.5);
    const swell = Math.sin(p * Math.PI);
    drawMark(ctx, {
      kind: "dot",
      colour: piece.travel === "blob" ? piece.colour : piece.mark.colour,
      x: (from.x + (to.x - from.x) * eased) / width,
      y: (from.y + (to.y - from.y) * eased) / height,
      angle: piece.travel === "blob" ? piece.angle : Math.atan2(to.y - from.y, to.x - from.x),
      stretch: piece.travel === "blob" ? 1.5 : 1.7 - 0.5 * p,
      radius: piece.radius * (piece.travel === "blob" ? 0.7 + 0.6 * swell : 1 + 0.45 * swell),
    }, on);
  }

  function drawDrops(now: number) {
    if (!drops.length) return;
    const dt = Math.min(lastDrop ? (now - lastDrop) / 1000 : 0.016, 0.034);
    lastDrop = now;
    drops = drops.filter((drop) => {
      drop.vy += GRAVITY * dt;
      drop.x += drop.vx * dt;
      drop.y += drop.vy * dt;
      return drop.vy < 0 || drop.y < drop.floor;
    });
    for (const { colour: c, x, y, vx, vy, radius } of drops) {
      const stretch = Math.min(1 + Math.hypot(vx, vy) / 700, 2.1);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(Math.atan2(vy, vx));
      ctx.scale(stretch, 1 / Math.sqrt(stretch));
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    if (!drops.length) lastDrop = 0;
  }

  /** The canvas changed size: everything is drawn again, in the same places. */
  function resize() {
    const box = canvas.getBoundingClientRect();
    if (!box.width || (box.width === width && box.height === height)) return;
    const first = width === 0;
    ({ width, height } = box);
    density = Math.min(devicePixelRatio || 1, 2);
    canvas.width = dry.width = Math.round(width * density);
    canvas.height = dry.height = Math.round(height * density);
    dryCtx.setTransform(density, 0, 0, density, 0, 0);
    if (first) {
      work = [firstStroke()];
    }
    work = work.map((item) => {
      if (!(item instanceof Stroke)) {
        drawMark(dryCtx, item, ground());
        return item;
      }
      const again = item.redraw(brushSize(), width, height, dryCtx);
      if (stroke?.line === item) stroke.line = again;
      else again.draw(dryCtx);
      return again;
    });
    // At once: setting the size blanked the canvas.
    cancelAnimationFrame(frame);
    draw(performance.now());
  }

  /** The section opens with one yellow stroke on the grey, in the space beside the words, or under them on a phone. */
  function firstStroke() {
    const line = new Stroke("#f4b400", 7);
    const top = width < 600 ? 0.43 : 0.6;
    for (let i = 0; i <= 40; i++) {
      const k = i / 40;
      line.points.push([0.62 + k * 0.3, top - 0.05 * Math.sin(k * 3.1) - k * 0.05]);
    }
    return line;
  }

  /* ── The bucket in hand ── */

  let grip: number | null = null;
  let at = { x: 0, y: 0 };
  let trail: { x: number; y: number; t: number }[] = [];
  let tilt = 0;
  let aim = 0;
  let sway = 0;
  let away: ReturnType<typeof setTimeout> | undefined;
  let lifting: AbortController | null = null;
  let dipped = false;
  let dip: ReturnType<typeof setTimeout> | undefined;

  function swayOn() {
    sway = 0;
    if (held.hidden) return;
    aim *= 0.86;
    tilt += (aim - tilt) * 0.24;
    held.style.transform = `translate(${at.x - GRIP.x}px, ${at.y - GRIP.y}px) rotate(${tilt.toFixed(2)}deg)`;
    if (Math.abs(aim) + Math.abs(tilt) > 0.1) sway = requestAnimationFrame(swayOn);
  }

  /** The bucket's speed over the last moments, px/s. Still if it was held before letting go. */
  function pace(now: number) {
    const a = trail[0];
    const b = trail.at(-1);
    if (!a || !b || b.t - a.t < 8 || now - b.t > 90) return { x: 0, y: 0 };
    return { x: ((b.x - a.x) / (b.t - a.t)) * 1000, y: ((b.y - a.y) / (b.t - a.t)) * 1000 };
  }

  function carry(e: PointerEvent) {
    clearTimeout(away);
    const [x, y] = place(e);
    at = { x, y: y - (e.pointerType === "mouse" ? 0 : ABOVE_FINGER) };
    trail.push({ ...at, t: e.timeStamp });
    while (trail.length > 2 && e.timeStamp - trail[0].t > 90) trail.shift();
    aim = calm.matches ? 0 : Math.max(-50, Math.min(50, pace(e.timeStamp).x / 22));
    if (held.hidden) {
      held.hidden = false;
      onCarry(true);
    }
    sway ||= requestAnimationFrame(swayOn);
  }

  function putBack() {
    clearTimeout(away);
    if (held.hidden || grip !== null) return;
    held.hidden = true;
    trail = [];
    onCarry(false);
  }

  /** Once it has finished tipping. */
  function putBackSoon() {
    clearTimeout(away);
    away = setTimeout(putBack, TIP_MS);
  }

  function toss(velocity: { x: number; y: number }) {
    const pieces = planToss({ from: at, velocity, colour, ground: ground() });
    onPaint(colour);
    if (calm.matches) {
      for (const piece of pieces) if (piece.travel !== "blob") keep(piece.mark);
    } else {
      const began = performance.now();
      flying.push(...pieces.map((piece) => ({ ...piece, began })));
      const turn = velocity.x >= 0 || Math.hypot(velocity.x, velocity.y) < 220 ? 118 : -118;
      const tin = held.firstElementChild;
      tin?.getAnimations().forEach((a) => a.cancel());
      tin?.animate(
        [
          { transform: "rotate(0)" },
          { transform: `rotate(${turn}deg)`, offset: 0.3 },
          { transform: `rotate(${turn * 0.9}deg)`, offset: 0.55 },
          { transform: "rotate(0)" },
        ],
        { duration: TIP_MS, easing: "cubic-bezier(.3,.7,.3,1)" },
      );
    }
    soon();
  }

  /* ── Pointer ── */

  function brushTo(x: number, y: number) {
    stroke?.line.add(x, y, brushSize(), width, height, dryCtx);
  }

  function beginStroke() {
    if (!stroke?.waiting) return;
    brushTo(...stroke.waiting);
    stroke.waiting = null;
    onPaint(stroke.line.colour);
  }

  canvas.addEventListener("pointerdown", (e) => {
    if (e.button || stroke || grip !== null) return;
    capture(e.pointerId);
    if (mode === "throw") {
      grip = e.pointerId;
      trail = [];
      carry(e);
      return;
    }
    const line = new Stroke(colour, newSeed());
    work.push(line);
    stroke = { line, pointer: e.pointerId, waiting: place(e) };
    // A finger may be about to scroll, so its paint waits for a sideways move or a lift.
    if (e.pointerType === "mouse") beginStroke();
    soon();
  }, listen);

  canvas.addEventListener("pointermove", (e) => {
    if (mode === "throw" && (grip === e.pointerId || (grip === null && e.pointerType === "mouse"))) {
      carry(e);
      return;
    }
    if (stroke?.pointer !== e.pointerId) return;
    if (stroke.waiting) {
      const [x, y] = place(e);
      const across = Math.abs(x - stroke.waiting[0]);
      if (across < SIDEWAYS || across < Math.abs(y - stroke.waiting[1])) return;
    }
    beginStroke();
    const steps = e.getCoalescedEvents?.() ?? [];
    for (const step of steps.length ? steps : [e]) brushTo(...place(step));
    soon();
  }, listen);

  function release(e: PointerEvent) {
    const up = e.type === "pointerup";
    if (grip === e.pointerId) {
      grip = null;
      if (up) toss(pace(e.timeStamp));
      // A mouse keeps the bucket in hand; a finger is gone once it has tipped.
      if (!up) putBack();
      else if (e.pointerType !== "mouse") putBackSoon();
      return;
    }
    if (stroke?.pointer !== e.pointerId) return;
    if (up) beginStroke();
    const { line } = stroke;
    stroke = null;
    if (line.points.length) line.draw(dryCtx);
    else work = work.filter((item) => item !== line);
    soon();
  }
  canvas.addEventListener("pointerup", release, listen);
  canvas.addEventListener("pointercancel", release, listen);
  canvas.addEventListener("pointerleave", () => {
    if (grip === null && !flying.length) putBack();
    else if (grip === null) putBackSoon();
  }, listen);

  function setCursor() {
    const brush = brushCursor(colour, dipped);
    canvas.style.cursor = mode === "throw" ? "none" : brush;
    // The buckets take it too: the brush stays in hand, and dips into the one picked.
    if (mode === "brush") section.style.setProperty("--brush", brush);
    else section.style.removeProperty("--brush");
  }

  const watch = new ResizeObserver(resize);
  watch.observe(canvas);
  setCursor();

  return {
    setColour(next) {
      colour = next;
      setCursor();
    },
    setMode(next) {
      mode = next;
      if (mode === "brush") {
        grip = null;
        putBack();
      }
      setCursor();
    },
    splash(tin, c) {
      if (calm.matches) return;
      jump(tin);
      clearTimeout(dip);
      dipped = true;
      setCursor();
      dip = setTimeout(() => {
        dipped = false;
        setCursor();
      }, DIP_MS);
      const box = canvas.getBoundingClientRect();
      const paint = tin.querySelector("[data-top]")?.getBoundingClientRect();
      if (!paint) return;
      const unit = paint.width / 49;
      const x = paint.left + paint.width / 2 - box.left;
      const y = paint.top + paint.height / 2 - box.top;
      for (let i = 0; i < 9; i++) {
        const vy = -(330 + Math.random() * 190) * Math.sqrt(unit);
        const airtime = (-2 * vy) / GRAVITY;
        const from = (Math.random() - 0.5) * paint.width * 0.5;
        const to = (Math.random() - 0.5) * paint.width * 0.62;
        drops.push({ colour: mix(c, (Math.random() - 0.55) * 0.12), x: x + from, y, vx: (to - from) / airtime, vy, radius: (1.8 + Math.random() * 2.6) * unit, floor: y });
      }
      soon();
    },
    pickUp(e, onLift) {
      if (e.button || grip !== null) return;
      lifting?.abort();
      const done = (lifting = new AbortController());
      const only = { signal: done.signal };
      // On the window: a fast drag has left the bucket before its first move.
      addEventListener("pointermove", (move) => {
        if (move.pointerId !== e.pointerId || Math.hypot(move.clientX - e.clientX, move.clientY - e.clientY) < 10) return;
        done.abort();
        onLift();
        grip = move.pointerId;
        trail = [];
        capture(move.pointerId);
        carry(move);
      }, only);
      addEventListener("pointerup", () => done.abort(), only);
      addEventListener("pointercancel", () => done.abort(), only);
    },
    clear() {
      work = [];
      stroke = null;
      flying = [];
      drops = [];
      dryCtx.clearRect(0, 0, width, height);
      soon();
    },
    destroy() {
      stop.abort();
      lifting?.abort();
      watch.disconnect();
      clearTimeout(away);
      clearTimeout(dip);
      cancelAnimationFrame(frame);
      cancelAnimationFrame(sway);
    },
  };
}

/** The bucket hops and a crown of paint stands up in it, then sinks back. */
function jump(tin: HTMLElement) {
  const run = (el: Element | null, frames: Keyframe[], options: KeyframeAnimationOptions) => {
    el?.getAnimations().filter((a) => a.id === "splash").forEach((a) => a.cancel());
    el?.animate(frames, { ...options, id: "splash", duration: 440 });
  };
  run(tin.querySelector("[data-crown]"), [
    { transform: "scale(.8, 0)", opacity: 1 },
    { transform: "scale(1.02, 1)", opacity: 1, offset: 0.32, easing: "cubic-bezier(.5,0,.8,.6)" },
    { transform: "scale(.9, 0)", opacity: 1 },
  ], { delay: 50, easing: "cubic-bezier(.2,.8,.3,1)" });
  run(tin.querySelector("svg"), [
    { transform: "translateY(0) scale(1)" },
    { transform: "translateY(4px) scale(1.06, .92)", offset: 0.2 },
    { transform: "translateY(-9px) scale(.97, 1.04)", offset: 0.55 },
    { transform: "translateY(-4px) scale(1)" },
  ], { easing: "cubic-bezier(.3,.7,.3,1)" });
}

/** A brush dipped in the colour, its tip on the pointer; `down`, it sits 12px lower. */
function brushCursor(colour: string, down: boolean): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 48 48"><g stroke="#0d0c0b" stroke-width="2" stroke-linejoin="round"><path d="M20 24 40 4q4 0 4 4L24 28z" fill="#8a5a3a"/><path d="m16 25 7 7 4-4-7-7z" fill="#e8e6e1"/><path d="M16 25q-8 2-9 9-1 5-5 9 13 3 18-3 3-4 3-8z" fill="${colour}"/></g></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}") 4 ${down ? 31 : 43}, crosshair`;
}
