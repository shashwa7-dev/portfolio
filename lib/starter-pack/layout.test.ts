import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { cardPose, createLanyard, LANYARD, stepLanyard } from "./lanyard";
import { HERO } from "@/lib/homepage/grid";
import { CARD, CELL_FIT, FALLBACK, FIGURE, HOLE, PANEL, WINDOW, layout } from "./layout";
import { STEP } from "./loop";

describe("desktop card placement", () => {
  const ROPE = LANYARD.segments * LANYARD.segLen;
  /**
   * A cell beside the buttons, CSS px from the hero's top left: the old
   * contact cell (L3, 58.2% of the width, to the right edge, top to 45.5% of
   * --hero-h), kept as plain inputs to `layout` until the badge's maths move
   * to the identity cell (intro-two-column plan, Task 4). --pad is 1.25% of
   * the width. `clear` is the buttons' right edge: the wider of the two is
   * the copy button showing the address, taken as 210px.
   */
  const BUTTONS = { w: 210, h: 36 + 8 + 32 };
  const CELL = { left: 0.582, base: 0.455 };
  const screen = (w: number, h: number) => {
    const pad = HERO.pad * w;
    const left = CELL.left * w;
    const cell = { left, right: w, base: CELL.base * Math.max(h, HERO.minHeight), clear: left + pad + BUTTONS.w };
    return { cell, box: { w, h }, buttonsBottom: pad + BUTTONS.h };
  };
  const BIG = screen(1440, 900);
  /** The card's edges in CSS px once it hangs still from the layout's anchor. */
  const rest = ({ scale, anchorX, anchorY }: ReturnType<typeof layout>) => {
    const s = createLanyard({ x: anchorX, y: anchorY }, 0);
    for (let i = 0; i < 2400; i++) stepLanyard(s, STEP, null);
    const { clip } = cardPose(s);
    const top = (clip.y - HOLE.y) * scale;
    const half = (CARD.w * scale) / 2;
    return { top, bottom: top + CARD.h * scale, centre: clip.x * scale, left: clip.x * scale - half, right: clip.x * scale + half };
  };

  it.each([
    [1280, 640],
    [1280, 800],
    [1440, 900],
    [1920, 1080],
  ])("hangs beside the buttons, never over them, at %ix%i", (w, h) => {
    const { cell, box, buttonsBottom } = screen(w, h);
    const card = rest(layout("hang", cell, ROPE, box));
    const overlaps = card.left < cell.clear && card.right > cell.left && card.top < buttonsBottom && card.bottom > 0;
    expect(overlaps).toBe(false);
    expect(card.left).toBeGreaterThanOrEqual(cell.clear + CELL_FIT.gap - 1);
    expect(card.right).toBeLessThanOrEqual(cell.right - CELL_FIT.inset + 1);
    expect(card.top).toBeGreaterThanOrEqual(0);
  });

  it("centres the card in the cell when the buttons leave room", () => {
    const cell = { ...BIG.cell, clear: BIG.cell.left + 20 };
    expect(Math.abs(rest(layout("hang", cell, ROPE, BIG.box)).centre - (cell.left + cell.right) / 2)).toBeLessThan(1);
  });

  it("sizes the card to 60% of the cell, at most 118px, when it fits", () => {
    const roomy = { ...BIG.cell, clear: BIG.cell.left };
    expect(CARD.w * layout("hang", roomy, ROPE, BIG.box).scale).toBeCloseTo(118, 6);
    expect(CARD.w * layout("hang", { left: 700, right: 850, base: 410, clear: 700 }, ROPE, BIG.box).scale).toBeCloseTo(90, 6);
  });

  it("shrinks the card to fit between the buttons and the edge, never below its minimum", () => {
    const tight = { left: 1000, right: 1300, base: 410, clear: 1150 };
    // 1300 - 16 - (1150 + 16) = 118 leaves exactly the full card; 40px less shrinks it.
    expect(CARD.w * layout("hang", tight, ROPE, BIG.box).scale).toBeCloseTo(118, 6);
    expect(CARD.w * layout("hang", { ...tight, clear: 1190 }, ROPE, BIG.box).scale).toBeCloseTo(78, 6);
    const none = layout("hang", { ...tight, clear: 1290 }, ROPE, BIG.box);
    expect(CARD.w * none.scale).toBeCloseTo(CELL_FIT.minWidth, 6);
    // Too tight even for the minimum: the right edge still holds.
    expect(rest(none).right).toBeLessThanOrEqual(tight.right - CELL_FIT.inset + 1);
  });

  it("rests the card's bottom 36px above the baseline", () => {
    expect(Math.abs(rest(layout("hang", BIG.cell, ROPE, BIG.box)).bottom - (BIG.cell.base - 36))).toBeLessThan(1);
  });

  it("finds its cell and the buttons: Hero and GetInTouch mark them, StarterPack reads both", () => {
    const read = (...p: string[]) => readFileSync(join(...p), "utf8");
    const hero = read("components", "home", "Hero.tsx");
    expect(hero.match(/data-badge-cell/g)).toHaveLength(1);
    expect(hero).toMatch(/data-cell="identity"[^>]*data-badge-cell/);
    expect(read("components", "home", "GetInTouch.tsx").match(/data-badge-clear/g)).toHaveLength(1);
    const pack = read("components", "starter-pack", "StarterPack.tsx");
    expect(pack).toContain('"[data-badge-cell]"');
    expect(pack).toContain('"[data-badge-clear]"');
  });

  it("hangs from above at the base size until the cell is measured", () => {
    const fallback = layout("hang", null, ROPE, BIG.box);
    expect(fallback.scale).toBe(FALLBACK.scale);
    expect(fallback.anchorY).toBe(FALLBACK.anchorY);
    expect(fallback.anchorY).toBeLessThan(0);
    expect(fallback.anchorX * fallback.scale).toBeCloseTo(BIG.box.w / 2, 6);
  });

  it("sizes its world to the hero's box, so a drag stays on the first screen", () => {
    const { scale, w, h } = layout("hang", BIG.cell, ROPE, BIG.box);
    expect(w * scale).toBeCloseTo(BIG.box.w, 6);
    expect(h * scale).toBeCloseTo(BIG.box.h, 6);
  });

  it("lands the bubbles on the bottom panel, not the badge's edge", () => {
    expect(PANEL.h).toBe(98);
    expect(WINDOW.h).toBe(CARD.h - PANEL.h);
    expect(WINDOW.x).toBe(CARD.strip);
  });

  it("the arm reaches the card's centre", () => {
    expect(LANYARD.armLen).toBe(CARD.h / 2 - HOLE.y);
  });

  it("places the figure across the card, under the strip, at the mascot's aspect", () => {
    expect(FIGURE.h).toBeCloseTo(CARD.h * 1.75);
    expect(FIGURE.w / FIGURE.h).toBeCloseTo(262 / 829);
    expect(FIGURE.x).toBeGreaterThan(0);
    expect(FIGURE.x).toBeLessThan(CARD.strip);
    expect(FIGURE.x + FIGURE.w).toBeLessThanOrEqual(CARD.w);
  });
});
