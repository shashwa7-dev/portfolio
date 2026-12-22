"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import { HandTap } from "@phosphor-icons/react/ssr";
import type { TFigure } from "@/lib/caseStudies/types";
import { duration, ease } from "@/lib/motionVariants";
import FigureFrame from "./FigureFrame";
import { FIGURE_CARD } from "@/components/common/figureCard";
import { cn } from "@/lib/utils";
import styles from "./Figure.module.css";

/**
 * A figure the reader drives: it never moves by itself. One labelled pin per
 * choice stands on the part of the drawing it works, with a hint under the
 * drawing, and the unpicked pin's dot pulses a few times until one is used.
 */
export default function ChoiceFigure({ figure, art, choose }: { figure: TFigure; art: string; choose: NonNullable<TFigure["choose"]> }) {
  const { title, steps, caption, alt } = figure;
  const [step, setStep] = useState(0);
  const [visible, setVisible] = useState(false);
  const [picked, setPicked] = useState(false);
  const card = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!card.current) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.intersectionRatio >= 0.5), { threshold: [0, 0.5] });
    observer.observe(card.current);
    return () => observer.disconnect();
  }, []);

  // Parts that travel when their choice is made.
  useEffect(() => {
    if (!visible || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const runs = [...(card.current?.querySelectorAll<SVGGElement>(".f-run") ?? [])]
      .filter((el) => el.dataset.on?.split(" ").includes(String(step)))
      .map((el) => {
        const stops: [number, number, number][] = JSON.parse(el.dataset.run ?? "[]");
        return el.animate(
          stops.map(([x, y, offset]) => ({ transform: `translate(${x}px, ${y}px)`, offset, easing: `cubic-bezier(${ease.figure.join(",")})` })),
          { duration: duration.figureRun * 1000 }
        );
      });
    return () => runs.forEach((run) => run.cancel());
  }, [step, visible]);

  function pick(to: number) {
    setPicked(true);
    setStep(to);
  }

  /** The drawing answers a press too: its left side is the first choice, its right the last. */
  function pickSide(event: MouseEvent<HTMLElement>) {
    const { left, width } = event.currentTarget.getBoundingClientRect();
    pick(Math.min(steps.length - 1, Math.floor(((event.clientX - left) / width) * steps.length)));
  }

  return (
    <FigureFrame title={title} steps={steps} now={step} caption={caption}>
      <div ref={card} role="group" aria-label={choose.hint} className={cn(FIGURE_CARD, "mt-2")}>
        <div className="relative">
          <div role="img" aria-label={alt} data-step={step} onClick={pickSide} className={`${styles.art} cursor-pointer`} dangerouslySetInnerHTML={{ __html: art }} />
          {choose.pins.map(({ label, left, foot }, i) => (
            <button
              key={label}
              type="button"
              aria-pressed={step === i}
              onClick={() => pick(i)}
              style={{ left: `${left}%`, top: `${foot}%` }}
              className={`absolute flex min-h-8 -translate-x-1/2 -translate-y-full items-center gap-1.5 whitespace-nowrap rounded-full border bg-background py-1 pl-2.5 pr-3 font-sans text-sm text-foreground transition-[border-color,transform] duration-fast ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal active:scale-[0.97] pointer-coarse:min-h-10 ${
                step === i ? "border-signal" : "border-border-strong"
              }`}
            >
              <span aria-hidden className={`size-2 rounded-full ${step === i || !picked ? "bg-signal" : "bg-border-strong"} ${visible && !picked && step !== i ? styles.invite : ""}`} />
              {label}
            </button>
          ))}
        </div>
        <p aria-hidden className="mt-2 flex items-center justify-center gap-1.5 text-sm text-muted-foreground">
          <HandTap className="size-4" />
          {choose.hint}
        </p>
      </div>
      <p aria-live="polite" className="sr-only">
        {picked ? steps[step] : ""}
      </p>
    </FigureFrame>
  );
}
