import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { LANYARD } from "./lanyard";
import { CARD, FIGURE, HANG, HOLE, PANEL, WINDOW, layout } from "./layout";

const MEASURE = 760;

describe("desktop card placement", () => {
  /** The big headline's box in a 1440-wide hero, CSS px from the hang box's top. */
  const LINE = { top: 185, bottom: 262 };
  const ROPE = LANYARD.segments * LANYARD.segLen;
  /** The card's edges at rest, in CSS px, for a layout result. */
  const edges = ({ scale, anchorX, anchorY }: ReturnType<typeof layout>) => {
    const top = (anchorY + ROPE - HOLE.y) * scale;
    return { top, bottom: top + CARD.h * scale, left: (anchorX - CARD.w / 2) * scale, right: (anchorX + CARD.w / 2) * scale };
  };

  it("hangs in the hero column's top-right corner, on its content edge", () => {
    for (let width = 1280; width <= 2560; width += 16) {
      const columnRight = (width + MEASURE) / 2 - HANG.padding;
      expect(edges(layout("hang", width, MEASURE, LINE, ROPE)).right, `width ${width}`).toBeCloseTo(columnRight, 3);
    }
  });

  it("rests the card's bottom on the bottom of the big headline", () => {
    for (const line of [LINE, { top: 160, bottom: 240 }, { top: 210, bottom: 300 }]) {
      expect(edges(layout("hang", 1440, MEASURE, line, ROPE)).bottom).toBeCloseTo(line.bottom, 3);
    }
  });

  it("sizes the card to fit above the headline's top, then 10% bigger, at most 0.5 before that", () => {
    const { scale } = layout("hang", 1440, MEASURE, LINE, ROPE);
    expect(scale).toBeCloseTo(((LINE.top - HANG.clearGap - HANG.topGap) / CARD.h) * HANG.grow, 6);
    expect(CARD.w * scale).toBeGreaterThan(115);
    expect(CARD.w * scale).toBeLessThan(128);
    expect(layout("hang", 1440, MEASURE, { top: 900, bottom: 980 }, ROPE).scale).toBeCloseTo(HANG.maxScale * HANG.grow, 6);
  });

  it("keeps the card's top below the screen's top edge", () => {
    expect(edges(layout("hang", 1440, MEASURE, LINE, ROPE)).top).toBeGreaterThan(0);
  });

  it("finds its headline: About.tsx marks it, StarterPack.tsx reads that mark", () => {
    const read = (...p: string[]) => readFileSync(join(...p), "utf8");
    expect(read("components", "About.tsx").match(/data-badge-line/g)).toHaveLength(1);
    expect(read("components", "starter-pack", "StarterPack.tsx")).toContain('"[data-badge-line]"');
  });

  it("hangs from above the screen at the base size until the headline is measured", () => {
    const fallback = layout("hang", 1440, MEASURE, null, ROPE);
    expect(fallback.scale).toBe(HANG.maxScale);
    expect(fallback.anchorY).toBe(HANG.anchorY);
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
