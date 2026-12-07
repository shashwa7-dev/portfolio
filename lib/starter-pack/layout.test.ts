import { describe, expect, it } from "vitest";
import { LANYARD } from "./lanyard";
import { CARD, CARD_W, FIGURE, HANG_CLEARANCE, HANG_EDGE, HOLE, PANEL, WINDOW, layout } from "./layout";

const MEASURE = 760;

describe("desktop card placement", () => {
  it("keeps the card clear of the hero column at every desktop width", () => {
    for (let width = 1280; width <= 2560; width += 16) {
      const { scale, anchorX } = layout("hang", width, MEASURE);
      const cardLeft = (anchorX - CARD_W / 2) * scale;
      const cardRight = (anchorX + CARD_W / 2) * scale;
      const heroRight = (width + MEASURE) / 2;
      expect(cardLeft - heroRight, `width ${width}`).toBeGreaterThanOrEqual(HANG_CLEARANCE - 0.5);
      expect(width - cardRight, `width ${width}`).toBeCloseTo(HANG_EDGE, 3);
    }
  });

  it("hangs the badge at its previewed size", () => {
    for (let width = 1280; width <= 2560; width += 16) {
      const { scale } = layout("hang", width, MEASURE);
      expect(CARD_W * scale, `width ${width}`).toBeCloseTo(160, 3);
    }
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
