"use client";

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { motion } from "motion/react";
import { ArrowCounterClockwise, PaintBrush, PaintBucket } from "@phosphor-icons/react/ssr";
import { isDark } from "@/lib/creative/paint/colour";
import type { TPainter } from "@/lib/creative/paint/engine";
import { OWN_START, PAINTS, type TPaintMode } from "@/lib/creative/paint/paints";
import { layoutMorph } from "@/lib/motionVariants";
import Bucket from "./Bucket";
import styles from "./PaintClose.module.css";

const OWN = PAINTS.length;
const WAYS = [
  { way: "brush", label: "Brush it", Icon: PaintBrush },
  { way: "throw", label: "Throw it", Icon: PaintBucket },
] as const;
const paint = (value: string) => ({ "--paint": value }) as CSSProperties;

/**
 * The page's last thought, on a grey the visitor can paint: pick a colour or
 * mix one, then brush it on or throw the bucket. Only their own strokes and
 * throws mark it. Nothing is saved or sent. The engine loads when the section
 * is near; the words and the credit never wait for it.
 */
export default function PaintClose({ line, credit }: { line: string; credit: string }) {
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const held = useRef<HTMLDivElement>(null);
  const painter = useRef<TPainter>(null);
  const [pick, setPick] = useState(0);
  const [own, setOwn] = useState(OWN_START);
  const [mixed, setMixed] = useState(false);
  const [mode, setMode] = useState<TPaintMode>("brush");
  const [painted, setPainted] = useState(false);
  const [halo, setHalo] = useState(false);
  const [carrying, setCarrying] = useState(false);

  const colour = pick === OWN ? own : PAINTS[pick].colour;
  /** What the engine should start with, whenever it arrives. */
  const now = useRef({ colour, mode });
  useEffect(() => {
    now.current = { colour, mode };
    painter.current?.setColour(colour);
    painter.current?.setMode(mode);
  }, [colour, mode]);

  useEffect(() => {
    let gone = false;
    const near = new IntersectionObserver(async ([entry]) => {
      if (!entry.isIntersecting) return;
      near.disconnect();
      const { startPainting } = await import("@/lib/creative/paint/engine");
      if (gone || !canvas.current || !held.current) return;
      painter.current = startPainting({
        canvas: canvas.current,
        held: held.current,
        ...now.current,
        onPaint: (used) => {
          setPainted(true);
          if (isDark(used)) setHalo(true);
        },
        onCarry: setCarrying,
      });
    }, { rootMargin: "600px" });
    if (section.current) near.observe(section.current);
    return () => {
      gone = true;
      near.disconnect();
      painter.current?.destroy();
      painter.current = null;
    };
  }, []);

  /** Selecting a bucket makes its paint jump. */
  function choose(i: number, tin: HTMLElement | null) {
    setPick(i);
    if (i === OWN) setMixed(true);
    if (tin) painter.current?.splash(tin, i === OWN ? own : PAINTS[i].colour);
  }

  function onTinDown(e: PointerEvent, i: number) {
    painter.current?.pickUp(e.nativeEvent, () => {
      setPick(i);
      if (i === OWN) setMixed(true);
      setMode("throw");
      // The engine needs them now, before React's next render.
      painter.current?.setColour(i === OWN ? own : PAINTS[i].colour);
      painter.current?.setMode("throw");
    });
  }

  function startOver() {
    if (!painted) return;
    painter.current?.clear();
    setPainted(false);
    setHalo(false);
  }

  return (
    <section ref={section} className={styles.paint} data-halo={halo || undefined} data-carry={carrying || undefined}>
      <canvas ref={canvas} aria-hidden />
      <div ref={held} className={styles.held} style={paint(colour)} aria-hidden hidden>
        <Bucket />
      </div>
      <div className={styles.over}>
        <p className={styles.line}>{line}</p>
        <div className={styles.tools}>
          <p className={styles.hint}>{mode === "throw" ? "Swing the bucket, then let go." : "Pick a colour, or mix your own. It’s your life."}</p>
          <div className={styles.foot}>
            <fieldset className={styles.tins}>
              <legend className="sr-only">Paint colour</legend>
              {PAINTS.map(({ name, colour: value }, i) => (
                <label key={name} style={paint(value)} onPointerDown={(e) => onTinDown(e, i)}>
                  <input type="radio" name="paint" aria-label={name} checked={pick === i} onChange={(e) => choose(i, e.currentTarget.parentElement)} />
                  <Bucket />
                </label>
              ))}
              <label className={styles.own} style={paint(mixed ? own : "url(#paint-mixed)")} onPointerDown={(e) => onTinDown(e, OWN)}>
                <input type="radio" name="paint" aria-label="Your own colour" checked={pick === OWN} onChange={(e) => choose(OWN, e.currentTarget.parentElement)} />
                <Bucket />
                {/* The browser's own picker, laid over the bucket. */}
                <input
                  type="color"
                  aria-label="Mix your own colour"
                  value={own}
                  onClick={(e) => choose(OWN, e.currentTarget.parentElement)}
                  onChange={(e) => {
                    setOwn(e.target.value);
                    setPick(OWN);
                    setMixed(true);
                  }}
                />
                <span className={styles.tip} aria-hidden>Mix your own</span>
              </label>
            </fieldset>
            {/* One bar for everything you can do with the paint. */}
            <div className={styles.bar} role="group" aria-label="Painting">
              {WAYS.map(({ way, label, Icon }) => (
                <label key={way}>
                  {mode === way && <motion.i layoutId="paint-way" transition={layoutMorph} className={styles.pick} aria-hidden />}
                  <input type="radio" name="how" checked={mode === way} onChange={() => setMode(way)} />
                  <span><Icon size={18} weight="fill" aria-hidden />{label}</span>
                </label>
              ))}
              <button type="button" aria-disabled={!painted} onClick={startOver}>
                <ArrowCounterClockwise size={18} aria-hidden />Start over
              </button>
            </div>
          </div>
        </div>
        <p className={styles.credit}>{credit}</p>
      </div>
      <Mixed />
    </section>
  );
}

/** The five film colours in stripes, for a bucket nobody has mixed yet. */
function Mixed() {
  return (
    <svg width={0} height={0} className="absolute" aria-hidden>
      <linearGradient id="paint-mixed">
        {PAINTS.slice(0, 5).flatMap(({ colour }, i) => [
          <stop key={`${colour}a`} offset={i / 5} stopColor={colour} />,
          <stop key={`${colour}b`} offset={(i + 1) / 5} stopColor={colour} />,
        ])}
      </linearGradient>
    </svg>
  );
}
