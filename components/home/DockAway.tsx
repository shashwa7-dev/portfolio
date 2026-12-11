"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { HERO } from "@/lib/homepage/grid";

/**
 * Keeps the global dock away while the homepage's first screen is in view.
 * A sentinel spans the hero from its top to `HERO.dockRevealAt` (85%) of its
 * real height (a percentage, so a first screen taller than 100dvh still
 * counts): while any of it is in the viewport the dock stays away; once it has
 * all scrolled above, the dock comes back, and it goes again when the visitor
 * returns. Below 1024px the hero stacks into several screens, so there the
 * sentinel stops at the same share of one screen when that is shorter
 * (`.dock-away` in app/globals.css), or the dock would stay away through
 * most of the hero.
 * A region rather than a line, so an instant jump (an anchor link,
 * End, "Back to top", back/forward) cannot skip it unseen: a 1px line that
 * starts below the viewport goes from below to above with no callback.
 *
 * The sentinel itself carries `data-dock-away`, from this component's own
 * state, so React is the attribute's one owner: it is server-rendered on (the
 * dock starts hidden, no flash) and nothing else can write it back. The Dock
 * block in app/globals.css keys on `body:has([data-dock-away])`, except
 * when `.no-script` is present, so visitors without JavaScript keep the dock,
 * or while the dock holds keyboard focus (`:focus-visible`), so it never
 * hides a control the visitor tabbed to; a mouse click does not hold it.
 * Only the homepage renders it, and it leaves with the hero on navigation.
 */
export default function DockAway() {
  const ref = useRef<HTMLDivElement>(null);
  const [away, setAway] = useState(true);

  useEffect(() => {
    const sentinel = ref.current;
    if (!sentinel) return;
    const observer = new IntersectionObserver((entries) => {
      // The newest entry: several can be queued before delivery.
      setAway(entries[entries.length - 1].isIntersecting);
    });
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden
      data-dock-away={away ? "" : undefined}
      className="dock-away pointer-events-none absolute left-0 top-0 w-px"
      style={{ "--dock-reveal-at": HERO.dockRevealAt } as CSSProperties}
    />
  );
}
