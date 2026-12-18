"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { DRAW_THRESHOLD, drawInStart } from "@/lib/blog/figures/drawIn";

/**
 * Plays a figure's draw-in once, as it first scrolls into view. The server
 * renders the finished drawing; only a figure still below the fold when this
 * runs is blanked (`data-draw="armed"`) and then played (`"play"`).
 */
export default function DrawIn({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const start = drawInStart({
      top: el.getBoundingClientRect().top,
      viewportHeight: window.innerHeight,
      reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    });
    if (start === "skip") return;

    el.dataset.draw = "armed";
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        el.dataset.draw = "play";
        observer.disconnect();
      },
      { threshold: DRAW_THRESHOLD }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className="fig-art">
      {children}
    </div>
  );
}
