"use client";

import { useEffect, useRef, useState } from "react";
import { HERO } from "@/lib/homepage/grid";

/**
 * Keeps the global dock away while the homepage's first screen is in view.
 * A 1px sentinel at `HERO.dockRevealAt` (85%) of the hero's real height (a
 * percentage `top`, so a first screen taller than 100dvh still counts); once
 * it has scrolled above the viewport the dock comes back, and it goes again
 * when the visitor returns.
 *
 * The sentinel itself carries `data-dock-away`, from this component's own
 * state, so React is the attribute's one owner: it is server-rendered on (the
 * dock starts hidden, no flash) and nothing else can write it back. The Dock
 * block in app/globals.css keys on `body:has([data-dock-away])`, except
 * when `.no-script` is present, so visitors without JavaScript keep the dock.
 * Only the homepage renders it, and it leaves with the hero on navigation.
 */
export default function DockAway() {
  const ref = useRef<HTMLDivElement>(null);
  const [away, setAway] = useState(true);

  useEffect(() => {
    const sentinel = ref.current;
    if (!sentinel) return;
    const observer = new IntersectionObserver(([entry]) => {
      const past = !entry.isIntersecting && entry.boundingClientRect.top < (entry.rootBounds?.top ?? 0);
      setAway(!past);
    });
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden
      data-dock-away={away ? "" : undefined}
      className="pointer-events-none absolute left-0 h-px w-px"
      style={{ top: `${HERO.dockRevealAt * 100}%` }}
    />
  );
}
