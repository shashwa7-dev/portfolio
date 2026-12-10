import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { cardPose, createLanyard, LANYARD, stepLanyard } from "./lanyard";
import { CARD, FALLBACK, FIGURE, HOLE, PANEL, WINDOW, layout } from "./layout";
import { STEP } from "./loop";

describe("desktop card placement", () => {
  const ROPE = LANYARD.segments * LANYARD.segLen;
  /** The badge cell (L3 to L4, top to `base`) of a 1440x900 first screen, CSS px from the hero's top left. */
  const CELL = { left: 838, right: 1073, base: 410 };
  const BOX = { w: 1440, h: 900 };
  /** The card's edges in CSS px once it hangs still from the layout's anchor. */
  const rest = ({ scale, anchorX, anchorY }: ReturnType<typeof layout>) => {
    const s = createLanyard({ x: anchorX, y: anchorY }, 0);
    for (let i = 0; i < 2400; i++) stepLanyard(s, STEP, null);
    const { clip } = cardPose(s);
    const top = (clip.y - HOLE.y) * scale;
    return { top, bottom: top + CARD.h * scale, centre: clip.x * scale };
  };

  it("centres the card in the badge cell", () => {
    expect(Math.abs(rest(layout("hang", CELL, ROPE, BOX)).centre - 955.5)).toBeLessThan(1);
  });

  it("sizes the card to 60% of the cell, at most 118px", () => {
    expect(CARD.w * layout("hang", CELL, ROPE, BOX).scale).toBeCloseTo(118, 6);
    expect(CARD.w * layout("hang", { left: 700, right: 850, base: 410 }, ROPE, BOX).scale).toBeCloseTo(90, 6);
  });

  it("rests the card's bottom 36px above the baseline", () => {
    expect(Math.abs(rest(layout("hang", CELL, ROPE, BOX)).bottom - 374)).toBeLessThan(1);
  });

  it("keeps the card's top below the screen's top edge at the smallest first screen", () => {
    // 1280x640: L3 and L4 at 0.582 and 0.745 of the width, `base` at 45.5% of the height.
    const cell = { left: Math.round(0.582 * 1280), right: Math.round(0.745 * 1280), base: Math.round(640 * 0.455) };
    expect(cell.base).toBe(291);
    expect(rest(layout("hang", cell, ROPE, { w: 1280, h: 640 })).top).toBeGreaterThanOrEqual(0);
  });

  it("finds its cell: Hero marks it, StarterPack reads that mark", () => {
    const read = (...p: string[]) => readFileSync(join(...p), "utf8");
    expect(read("components", "home", "Hero.tsx").match(/data-badge-cell/g)).toHaveLength(1);
    expect(read("components", "starter-pack", "StarterPack.tsx")).toContain('"[data-badge-cell]"');
  });

  it("hangs from above at the base size until the cell is measured", () => {
    const fallback = layout("hang", null, ROPE, BOX);
    expect(fallback.scale).toBe(FALLBACK.scale);
    expect(fallback.anchorY).toBe(FALLBACK.anchorY);
    expect(fallback.anchorY).toBeLessThan(0);
  });

  it("sizes its world to the hero's box, so a drag stays on the first screen", () => {
    const { scale, w, h } = layout("hang", CELL, ROPE, BOX);
    expect(w * scale).toBeCloseTo(BOX.w, 6);
    expect(h * scale).toBeCloseTo(BOX.h, 6);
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
