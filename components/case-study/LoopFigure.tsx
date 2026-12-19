"use client";

import { useEffect, useRef, useState } from "react";
import type { TFigure } from "@/lib/caseStudies/types";
import type { TLoop } from "@/lib/figures";
import { ease } from "@/lib/motionVariants";
import FigureFrame from "./FigureFrame";
import { FIGURE_CARD } from "@/components/common/figureCard";
import { cn } from "@/lib/utils";
import VideoToggle from "@/components/media/VideoToggle";
import styles from "./Figure.module.css";

type Stop = [offset: number, x: number, y: number, alpha: number, ease: "move" | "line" | "fall"];
const bezier = (c: readonly number[]) => `cubic-bezier(${c.join(",")})`;
const EASE = { move: bezier(ease.figureMove), line: "linear", fall: bezier(ease.figureFall) };

/**
 * A figure that shows a process: it loops while half of it is on screen, with
 * the demo videos' pause button. The drawing carries its own keys (see
 * lib/figures/clock.ts); this plays them all on one clock, so a pause freezes
 * everything where it is. Under reduced motion it stays as the server drew it
 * until play is pressed.
 */
export default function LoopFigure({ figure, art, loop }: { figure: TFigure; art: string; loop: TLoop }) {
  const { title, steps, caption, alt } = figure;
  const { length, rest, lines } = loop;
  const lineAt = (time: number) => Math.max(0, lines.findLastIndex((from) => from <= time));
  const card = useRef<HTMLDivElement>(null);
  const [line, setLine] = useState(() => lineAt(rest));
  const [playing, setPlaying] = useState(false);
  const controls = useRef<{ want: (on: boolean) => void }>(null);

  useEffect(() => {
    const el = card.current;
    if (!el) return;
    const cues = [...el.querySelectorAll<SVGGElement>("[data-cue]")].map((node) => ({ node, spans: JSON.parse(node.dataset.cue ?? "[]") as [number, number][] }));
    let parts: Animation[] = [];
    let frame = 0, visible = false, wanted = false, reported = false;

    const build = (from: number) => {
      parts = [...el.querySelectorAll<SVGGElement>("[data-track]")].map((node) => {
        const stops: Stop[] = JSON.parse(node.dataset.track ?? "[]");
        const fades = stops.some((s) => s[3] !== 1);
        const start = Number(node.dataset.from ?? 0);
        const part = node.animate(
          stops.map(([offset, x, y, alpha], i) => ({ offset, transform: `translate(${x}px, ${y}px)`, easing: EASE[(stops[i + 1] ?? stops[i])[4]], ...(fades && { opacity: alpha }) })),
          { duration: length * 1000, iterations: Infinity, iterationStart: start ? 1 - start / length : 0 }
        );
        part.pause();
        part.currentTime = from * 1000;
        return part;
      });
    };
    const paint = () => {
      const time = (Number(parts[0]?.currentTime ?? 0) / 1000) % length;
      for (const { node, spans } of cues) node.toggleAttribute("data-lit", spans.some(([a, b]) => time >= a && time < b));
      setLine(lines.findLastIndex((from) => from <= time));
      frame = requestAnimationFrame(paint);
    };
    const update = () => {
      cancelAnimationFrame(frame);
      const go = wanted && visible;
      for (const part of parts) if (go) part.play(); else part.pause();
      if (go) paint();
    };
    const want = (on: boolean) => {
      wanted = on;
      if (on && !parts.length) build(rest);
      setPlaying(on);
      update();
    };
    controls.current = { want };

    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.intersectionRatio >= 0.5;
        // The first report comes at once, on screen or not.
        if (!reported && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
          build(0);
          want(true);
        }
        reported = true;
        update();
      },
      { threshold: [0, 0.5] }
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      parts.forEach((part) => part.cancel());
    };
  }, [length, rest, lines]);

  return (
    <FigureFrame title={title} steps={steps} now={line} caption={caption}>
      <div ref={card} className={cn(FIGURE_CARD, "mt-2")}>
        <div role="img" aria-label={alt} className={styles.art} dangerouslySetInnerHTML={{ __html: art }} />
        <VideoToggle playing={playing} onToggle={() => controls.current?.want(!playing)} label={title} />
      </div>
    </FigureFrame>
  );
}
