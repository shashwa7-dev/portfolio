"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { ArrowCounterClockwise } from "@phosphor-icons/react/ssr";
import { DRAW_ROOT_MARGIN, DRAW_SPEEDS, drawInStart, type DrawSpeed } from "@/lib/blog/figures/drawIn";

/**
 * A drawn figure, framed like a project card: the grey shell around a white
 * card holding the drawing, then a foot on the shell with the count from the
 * data on the left and Replay and the speed on the right. The draw-in plays
 * once as the figure first scrolls into view. The server renders the finished
 * drawing; only a figure still below the fold when this runs is blanked
 * (`data-draw="armed"`) and then played (`"play"`). Replay, or picking a
 * speed, blanks it and plays it again at that speed.
 */
export default function DrawIn({ count, children }: { count: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const observer = useRef<IntersectionObserver>(undefined);
  const [speed, setSpeed] = useState<DrawSpeed>(1);
  const controls = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Shown only once they work; hidden, not absent, until then, so nothing shifts.
    if (controls.current) controls.current.dataset.ready = "";
    const el = ref.current;
    if (!el) return;
    const start = drawInStart({
      top: el.getBoundingClientRect().top,
      viewportHeight: window.innerHeight,
      reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    });
    if (start === "skip") return;

    el.dataset.draw = "armed";
    observer.current = new IntersectionObserver(
      ([entry]) => {
        // A zero-height overlap is the edge touching, not the figure in view.
        if (!entry.isIntersecting || entry.intersectionRect.height === 0) return;
        el.dataset.draw = "play";
        observer.current?.disconnect();
      },
      { rootMargin: DRAW_ROOT_MARGIN, threshold: 0 }
    );
    observer.current.observe(el);
    return () => observer.current?.disconnect();
  }, []);

  const replay = (next: DrawSpeed = speed) => {
    const el = ref.current;
    if (!el) return;
    observer.current?.disconnect();
    // Written here, not left to the next render, so a new speed is in place before it plays.
    el.style.setProperty("--figure-speed", String(next));
    // Blank it with no transition (armed has none), let that paint, then play.
    el.dataset.draw = "armed";
    void el.getBoundingClientRect();
    requestAnimationFrame(() => {
      el.dataset.draw = "play";
    });
  };

  return (
    <div className="fig-shell">
      <div className="fig-card">
        <div ref={ref} className="fig-art" style={{ "--figure-speed": speed } as CSSProperties}>
          {children}
        </div>
      </div>
      <div className="fig-foot">
        <span className="fig-count">{count}</span>
        <div ref={controls} className="fig-controls">
          <button type="button" className="code-copy" onClick={() => replay()}>
            <ArrowCounterClockwise aria-hidden />
            Replay
          </button>
          <div role="group" aria-label="Drawing speed" className="fig-speed">
            {DRAW_SPEEDS.map((s) => (
              <button
                key={s}
                type="button"
                className="code-copy"
                aria-pressed={speed === s}
                onClick={() => {
                  setSpeed(s);
                  replay(s);
                }}
              >
                {s}x
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
