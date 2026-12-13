/*
 * Overflow audit for the homepage (and the site footer), ported from the
 * phone mockup's check (docs/superpowers/specs/2026-12-10-homepage-grid/phone.html).
 * A DevTools console snippet, not a Node script: nothing runs it in CI.
 *
 * How to run it:
 *   1. Open the homepage (`npm run dev`, then http://localhost:3001/) in
 *      Chrome and open DevTools. Turn on device mode (Cmd+Shift+M).
 *   2. Set the viewport to each of these sizes in turn:
 *        320x568, 375x667, 375x812, 390x844, 430x932 and 1024x768, and the
 *        short desktops 1024x640, 1280x690, 1440x640 and 1470x830.
 *   3. Paste this whole file into the Console and press Enter. Read the
 *      count it logs last: it should be 0. Each offender is logged above it
 *      with the reason and the element (hover it to see it on the page).
 *   4. Run it again with every <details> opened (the questions, and the
 *      "Backend and testing" fold below 1024px). The snippet defines
 *      `openAllDetails()` for that: call it, then paste the snippet again.
 *      Reload before the next size, which closes them again.
 *
 * What counts as overflow: an element whose box sticks out of the viewport
 * on either side, or one whose content spills out of its own box
 * (`scrollWidth > clientWidth + 1` while its overflow-x is visible). It
 * walks everything inside `main` and `footer`, and skips what is meant to
 * overflow or is not laid out: the strip (`.strip`, it drifts), SVGs, the
 * timeline's tooltip (`.hero-tip`), visually hidden text (`.sr-only`, such
 * as the timeline's list of ships: 1px wide, so its text always "spills"),
 * the inside of a closed <details>, and anything with no width (hidden).
 *
 * From 1024px it also checks the first screen's height, in two ways.
 * Per cell (each `[data-hero] > .home-cell` and `.matrix-area`): a cell's
 * content must fit its own box. Downward spill shows as `scrollHeight` past
 * `clientHeight` (the cells are overflow: visible, so they report it). The
 * stat cells are flex-end, so theirs spills upward: the first child's top
 * must not sit above the cell's top plus its padding-top. The hero-level
 * check is only a backstop: `[data-hero]` is exactly --hero-h tall with
 * fixed rows, so it never grows when a cell overflows its row, and upward
 * spill never counts in scrollHeight; it sees nothing but a runaway row.
 * Run the per-cell check at 1024x640 with a stat hovered (two-line
 * evidence). Below 1024px the hero is a stack of several screens, so none
 * of this applies.
 */
(() => {
  const SKIP = ".strip, svg, .hero-tip, .sr-only";
  const viewW = document.documentElement.clientWidth;
  const offenders = [];
  for (const root of document.querySelectorAll("main, footer")) {
    for (const el of root.querySelectorAll("*")) {
      if (el.closest(SKIP)) continue;
      // Inside a closed <details>, but not its summary: not shown.
      const fold = el.closest("details:not([open])");
      if (fold && !el.closest("summary")) continue;
      const r = el.getBoundingClientRect();
      if (!r.width) continue;
      const out = r.right > viewW + 0.5 || r.left < -0.5;
      const spill =
        el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).overflowX === "visible" && el.clientWidth > 0;
      if (out || spill) offenders.push({ el, why: out ? "sticks out of the viewport" : "spills its own box" });
    }
  }
  // The first screen never grows (HERO in lib/homepage/grid.ts): from 1024px a
  // scrollHeight past the clientHeight means a cell is taller than its row.
  const hero = document.querySelector("[data-hero]");
  if (hero && viewW >= 1024) {
    if (hero.scrollHeight !== hero.clientHeight) {
      offenders.push({ el: hero, why: `first screen grew (scrollHeight ${hero.scrollHeight} != clientHeight ${hero.clientHeight})` });
    }
    for (const cell of hero.querySelectorAll(":scope > .home-cell, .matrix-area")) {
      if (!cell.clientHeight) continue;
      if (cell.scrollHeight > cell.clientHeight + 0.5) {
        offenders.push({ el: cell, why: `content spills below its cell (scrollHeight ${cell.scrollHeight} > clientHeight ${cell.clientHeight})` });
      }
      // The first in-flow child: the stat clip is absolutely positioned, so it is skipped.
      const first = [...cell.children].find((c) => !["absolute", "fixed"].includes(getComputedStyle(c).position));
      const cs = getComputedStyle(cell);
      if (first && cs.justifyContent === "flex-end") {
        const room = cell.getBoundingClientRect().top + parseFloat(cs.paddingTop);
        if (first.getBoundingClientRect().top < room - 0.5) {
          offenders.push({ el: cell, why: "content spills above its cell (past the top padding)" });
        }
      }
    }
  }
  for (const { el, why } of offenders) console.log(why, el);
  console.log(`overflow audit at ${viewW}px: ${offenders.length} element${offenders.length === 1 ? "" : "s"} overflow`);
  // The questions share a `name` (one open at a time), so drop it first or
  // opening one would close the rest. Reload the page to put it back.
  window.openAllDetails = () => {
    for (const d of document.querySelectorAll("main details, footer details")) {
      d.removeAttribute("name");
      d.open = true;
    }
  };
  return offenders.length;
})();
