"use client";

import { useEffect, useRef, useState, type ComponentProps } from "react";
import { cellAt, focusAt, scrollEdges, tipOver, type Rect } from "@/lib/homepage/grid";

/**
 * The hero's one client island: it renders the hero's `<section>` (props
 * pass through) and, on hover devices, three pointer interactions over the
 * server-rendered grid. Everything they show is CSS keyed on attributes set
 * here ("Homepage grid" and "Homepage stats and timeline" in app/globals.css):
 *
 * - the cell highlight (from 1024px): one box moved onto the cell under the
 *   pointer (`cellAt`, the merged lede and contact cells as one), hidden over the strip;
 * - the spotlight (from 1024px): `data-focus` on the hero from the stat
 *   column under the pointer (`focusAt`) or the hovered key item;
 * - the tooltip: a lit dot's `data-title` and `data-detail`, beside the
 *   pointer. Hidden from screen readers: the matrix's hidden list carries
 *   the same text.
 *
 * One passive pointermove and one pointerleave on the hero, folded into one
 * frame; nothing runs while the pointer is outside. The matrix boot plays
 * once a page load: a client-side return to `/` renders `data-boot="off"`.
 *
 * Below 1024px the matrix (`.matrix`) is the timeline's sideways scroller,
 * and this island runs it: it opens it at the end (now), makes it a named,
 * focusable group, keeps `.at-start` / `.at-end` on it for the edge fades,
 * and shows a tapped dot's tooltip above the dot, inside the scroller,
 * hidden again on any scroll.
 */

/** Set after the first mount; module state, so it lasts until a reload. */
let booted = false;

/** Hover devices from 1024px get the highlight and the spotlight; any hover device the tooltip. */
const WIDE = "(hover: hover) and (min-width: 1024px)";
const HOVER = "(hover: hover)";
/** Below the desktop grid, where the matrix scrolls sideways. */
const PHONE = "(max-width: 1023px)";
/** How far from a tap a lit dot still counts as tapped, px: the dots are much smaller than a finger. */
const TAP_REACH = 12;
/** The tooltip's offset from the pointer and its least margin to the viewport's edge, px. */
const TIP_OFFSET = 14;
const TIP_MARGIN = 8;

type Geometry = { cols: number[]; rows: number[]; matrixTop: number };

/** Cumulative edges, from 0, of resolved px tracks such as "388px 226.5px". */
function trackEdges(tracks: string): number[] {
  const out = [0];
  for (const t of tracks.trim().split(/\s+/)) out.push(out[out.length - 1] + parseFloat(t));
  return out;
}

/** The grid's edges and the matrix's top, in px from the hero's top-left; null off the grid. */
function measure(hero: HTMLElement): Geometry | null {
  const matrix = hero.querySelector(".matrix");
  const style = getComputedStyle(hero);
  const cols = trackEdges(style.gridTemplateColumns);
  const rows = trackEdges(style.gridTemplateRows);
  if (!matrix || cols.length !== 6 || rows.length !== 5 || ![...cols, ...rows].every(Number.isFinite)) {
    return null;
  }
  const matrixTop = matrix.getBoundingClientRect().top - hero.getBoundingClientRect().top;
  return { cols, rows, matrixTop };
}

export default function HeroInteractions({ children, ...props }: ComponentProps<"section">) {
  const heroRef = useRef<HTMLElement>(null);
  const cellRef = useRef<HTMLDivElement>(null);
  const tipRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLSpanElement>(null);
  const detailRef = useRef<HTMLSpanElement>(null);
  // Read once: false on the server and on a hard load, so both renders match.
  const [bootOff] = useState(() => booted);

  useEffect(() => {
    booted = true;
  }, []);

  useEffect(() => {
    const hero = heroRef.current;
    const box = cellRef.current;
    const tip = tipRef.current;
    const title = titleRef.current;
    const detail = detailRef.current;
    if (!hero || !box || !tip || !title || !detail) return;

    const wide = matchMedia(WIDE);
    const hover = matchMedia(HOVER);
    const phone = matchMedia(PHONE);
    const scroller = hero.querySelector<HTMLElement>(".matrix");
    let geo: Geometry | null = null;
    let last: PointerEvent | null = null;
    let frame = 0;
    let placed = "";
    let dot: Element | null = null;
    let tipW = 0;
    let tipH = 0;

    const hideCell = () => {
      placed = "";
      delete box.dataset.live;
    };
    const clearFocus = () => {
      delete hero.dataset.focus;
    };
    const hideTip = () => {
      dot = null;
      delete tip.dataset.show;
    };

    const placeCell = (c: Rect) => {
      const key = `${c.x0} ${c.y0} ${c.x1} ${c.y1}`;
      if (key === placed) return;
      placed = key;
      box.style.width = `${c.x1 - c.x0}px`;
      box.style.height = `${c.y1 - c.y0}px`;
      box.style.transform = `translate(${c.x0}px, ${c.y0}px)`;
      // Hidden, the box has no transform or size transition: commit the new
      // place before showing it, so it fades in where it is instead of sliding.
      if (!("live" in box.dataset)) {
        void box.offsetWidth;
        box.dataset.live = "";
      }
    };

    /** Fills and shows the tooltip for a dot, measuring it only when the dot changes. */
    const fillTip = (lit: Element) => {
      if (lit === dot) return;
      dot = lit;
      title.textContent = lit.getAttribute("data-title");
      detail.textContent = lit.getAttribute("data-detail");
      tip.dataset.show = "";
      tipW = tip.offsetWidth;
      tipH = tip.offsetHeight;
    };
    const placeTip = (left: number, top: number) => {
      tip.style.transform = `translate(${left}px, ${top}px)`;
    };

    const showTip = (lit: Element, x: number, y: number) => {
      fillTip(lit);
      const root = document.documentElement;
      const left = Math.max(TIP_MARGIN, Math.min(x + TIP_OFFSET, root.clientWidth - tipW - TIP_MARGIN));
      const top = Math.max(TIP_MARGIN, Math.min(y + TIP_OFFSET, root.clientHeight - tipH - TIP_MARGIN));
      placeTip(left, top);
    };

    // The phone scroller.
    const edges = () => {
      if (!scroller) return;
      const e = scrollEdges(scroller.scrollLeft, scroller.scrollWidth, scroller.clientWidth);
      scroller.classList.toggle("at-start", e.atStart);
      scroller.classList.toggle("at-end", e.atEnd);
    };
    const onScroll = () => {
      hideTip();
      edges();
    };
    /** The lit dot nearest the tap, within TAP_REACH. */
    const litNear = (x: number, y: number): Element | null => {
      let best: Element | null = null;
      let reach = TAP_REACH;
      for (const lit of scroller?.querySelectorAll(".lit") ?? []) {
        const r = lit.getBoundingClientRect();
        const d = Math.hypot((r.left + r.right) / 2 - x, (r.top + r.bottom) / 2 - y);
        if (d <= reach) {
          reach = d;
          best = lit;
        }
      }
      return best;
    };
    /** A tap on the scroller shows the nearest lit dot's tooltip; a tap anywhere else hides it. */
    const onTap = (e: MouseEvent) => {
      const target = e.target instanceof Element ? e.target : null;
      const lit = scroller && target && scroller.contains(target) ? litNear(e.clientX, e.clientY) : null;
      if (!scroller || !lit) {
        hideTip();
        return;
      }
      fillTip(lit);
      const r = lit.getBoundingClientRect();
      const box = scroller.getBoundingClientRect();
      const at = tipOver(
        { x0: r.left, x1: r.right, y0: r.top, y1: r.bottom },
        { w: tipW, h: tipH },
        { x0: box.left, x1: box.right },
        document.documentElement.clientWidth,
      );
      placeTip(at.left, at.top);
    };

    let phoneOn = false;
    const syncPhone = () => {
      if (!scroller || phone.matches === phoneOn) return;
      phoneOn = phone.matches;
      if (phoneOn) {
        scroller.tabIndex = 0;
        scroller.setAttribute("role", "group");
        scroller.setAttribute("aria-label", scroller.dataset.scrollLabel ?? "");
        // Open on now.
        scroller.scrollLeft = scroller.scrollWidth;
        edges();
        scroller.addEventListener("scroll", onScroll, { passive: true });
        hero.addEventListener("click", onTap);
        // The tooltip is fixed to the viewport: it would part from its dot.
        window.addEventListener("scroll", hideTip, { passive: true });
        return;
      }
      scroller.removeAttribute("tabindex");
      scroller.removeAttribute("role");
      scroller.removeAttribute("aria-label");
      scroller.classList.remove("at-start", "at-end");
      scroller.removeEventListener("scroll", onScroll);
      hero.removeEventListener("click", onTap);
      window.removeEventListener("scroll", hideTip);
      hideTip();
    };

    const tick = () => {
      frame = 0;
      const e = last;
      if (!e) return;
      const target = e.target instanceof Element ? e.target : null;
      if (wide.matches) {
        geo ??= measure(hero);
        if (geo) {
          const r = hero.getBoundingClientRect();
          const x = e.clientX - r.left;
          const y = e.clientY - r.top;
          const cell = cellAt(x, y, geo.cols, geo.rows);
          if (cell) placeCell(cell);
          else hideCell();
          const focus = target?.closest<HTMLElement>("[data-key]")?.dataset.key ?? focusAt(x, y, geo);
          if (!focus) clearFocus();
          else if (hero.dataset.focus !== focus) hero.dataset.focus = focus;
        }
      }
      const lit = target?.closest(".lit");
      if (lit) showTip(lit, e.clientX, e.clientY);
      else hideTip();
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      last = e;
      if (!frame) frame = requestAnimationFrame(tick);
    };
    const onLeave = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      last = null;
      // Measured afresh on the next entry: fonts or the window may have moved r4.
      geo = null;
      hideCell();
      clearFocus();
      hideTip();
    };

    let listening = false;
    const listen = () => {
      if (hover.matches === listening) return;
      listening = hover.matches;
      if (listening) {
        hero.addEventListener("pointermove", onMove, { passive: true });
        hero.addEventListener("pointerleave", onLeave, { passive: true });
      } else {
        hero.removeEventListener("pointermove", onMove);
        hero.removeEventListener("pointerleave", onLeave);
        onLeave();
      }
    };
    const onWide = () => {
      geo = null;
      if (!wide.matches) {
        hideCell();
        clearFocus();
      }
    };

    // The tracks only change when the hero or the stats row (under r4) resizes;
    // so do the phone scroller's width and so its edges.
    const resize = new ResizeObserver(() => {
      geo = null;
      if (phoneOn) edges();
    });
    resize.observe(hero);
    const stats = hero.querySelector('[data-cell="stats"]');
    if (stats) resize.observe(stats);

    listen();
    syncPhone();
    hover.addEventListener("change", listen);
    wide.addEventListener("change", onWide);
    phone.addEventListener("change", syncPhone);
    return () => {
      hover.removeEventListener("change", listen);
      wide.removeEventListener("change", onWide);
      phone.removeEventListener("change", syncPhone);
      scroller?.removeEventListener("scroll", onScroll);
      hero.removeEventListener("click", onTap);
      window.removeEventListener("scroll", hideTip);
      resize.disconnect();
      hero.removeEventListener("pointermove", onMove);
      hero.removeEventListener("pointerleave", onLeave);
      onLeave();
    };
  }, []);

  return (
    <>
      <section ref={heroRef} data-boot={bootOff ? "off" : undefined} {...props}>
        {/* First, so the cells' content paints over it. */}
        <div ref={cellRef} aria-hidden className="hero-cell-hl" />
        {children}
      </section>
      {/* Outside the hero: fixed to the viewport, clipped by nothing. */}
      <div ref={tipRef} role="tooltip" aria-hidden className="hero-tip">
        <span ref={titleRef} className="block font-sans text-ui font-medium" />
        <span ref={detailRef} className="hero-tip-detail block font-mono text-meta" />
      </div>
    </>
  );
}
