import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { cardPose, createLanyard, LANYARD, stepLanyard } from "./lanyard";
import { HERO } from "@/lib/homepage/grid";
import { CARD, CELL_FIT, FALLBACK, FIGURE, HOLE, PANEL, STRAP, SWAY, WINDOW, layout } from "./layout";
import { STEP } from "./loop";
import { starterPack } from "./config";

describe("desktop card placement", () => {
  /**
   * The identity cell, CSS px from the hero's top left: from the left edge to
   * L1, down to `base`. `clear` is the largest right edge of the name block
   * and the buttons.
   */
  const CELL = { left: 0, right: 388, base: 450, clear: 180 };
  const BOX = { w: 1440, h: 900 };
  /** The card's edges in CSS px once it hangs still from the layout's anchor. */
  const rest = ({ scale, anchorX, anchorY, segLen }: ReturnType<typeof layout>) => {
    const p = { ...LANYARD, segLen };
    const s = createLanyard({ x: anchorX, y: anchorY }, 0, p);
    for (let i = 0; i < 2400; i++) stepLanyard(s, STEP, null, p);
    const { clip } = cardPose(s);
    const top = (clip.y - HOLE.y) * scale;
    const half = (CARD.w * scale) / 2;
    return { top, bottom: top + CARD.h * scale, centre: clip.x * scale, left: clip.x * scale - half, right: clip.x * scale + half };
  };

  const SWAY_PER_WIDTH = SWAY / CARD.w;

  it("fits the card and its swing between the buttons and L1: 132px wide here, and the swing never crosses either margin", () => {
    const l = layout("hang", CELL, BOX);
    expect(l.visible).toBe(true);
    // Span 196 to 372 holds w * (1 + 2 * 41.6 / 256) = w * 1.325, so w is 132.
    expect(CARD.w * l.scale).toBeCloseTo(132, 6);
    const r = rest(l);
    const sway = CARD.w * l.scale * SWAY_PER_WIDTH;
    expect(r.left - sway).toBeGreaterThanOrEqual(CELL.clear + CELL_FIT.gap - 1);
    expect(r.right + sway).toBeLessThanOrEqual(CELL.right - CELL_FIT.inset + 1);
    // The span is what limits it, so the sway room is the same on both sides.
    expect(Math.abs(r.left - sway - (CELL.clear + CELL_FIT.gap))).toBeLessThan(1.5);
  });

  it("shrinks to fit a tighter span, keeping the swing inside both margins", () => {
    const l = layout("hang", { ...CELL, clear: 250 }, BOX);
    expect(l.visible).toBe(true);
    expect(CARD.w * l.scale).toBeCloseTo(80, 6);
    const r = rest(l);
    const sway = CARD.w * l.scale * SWAY_PER_WIDTH;
    expect(r.left - sway).toBeGreaterThanOrEqual(250 + CELL_FIT.gap - 1);
    expect(r.right + sway).toBeLessThanOrEqual(CELL.right - CELL_FIT.inset + 1);
  });

  it("is hidden when less than the minimum width is left, at the base scale", () => {
    const l = layout("hang", { ...CELL, clear: 280 }, BOX);
    expect(l.visible).toBe(false);
    expect(l.scale).toBe(FALLBACK.scale);
    expect(Number.isFinite(l.anchorX) && Number.isFinite(l.anchorY)).toBe(true);
    const edge = layout("hang", { ...CELL, clear: 270 }, BOX);
    expect(edge.visible).toBe(true);
    expect(CARD.w * edge.scale).toBeCloseTo(CELL_FIT.minWidth, 6);
  });

  it("is at most 140px wide, and 60% of a narrow cell", () => {
    expect(CELL_FIT.maxWidth).toBe(140);
    expect(CARD.w * layout("hang", { left: 0, right: 900, base: 410, clear: 0 }, BOX).scale).toBeCloseTo(140, 6);
    expect(CARD.w * layout("hang", { left: 0, right: 160, base: 410, clear: 0 }, BOX).scale).toBeCloseTo(96, 6);
  });

  it("rests the card's bottom 36px above the baseline", () => {
    expect(Math.abs(rest(layout("hang", CELL, BOX)).bottom - (CELL.base - 36))).toBeLessThan(1);
  });

  it("finds its cell and the buttons: Hero and GetInTouch mark them, StarterPack reads both", () => {
    const read = (...p: string[]) => readFileSync(join(...p), "utf8");
    const hero = read("components", "home", "Hero.tsx");
    expect(hero.match(/data-badge-cell/g)).toHaveLength(1);
    expect(hero).toMatch(/data-cell="identity"[^>]*data-badge-cell/);
    expect(read("components", "home", "GetInTouch.tsx").match(/data-badge-clear/g)).toHaveLength(1);
    expect(read("components", "home", "Identity.tsx").match(/<\w+ data-badge-clear/g)).toHaveLength(1);
    const pack = read("components", "starter-pack", "StarterPack.tsx");
    expect(pack).toContain('"[data-badge-cell]"');
    expect(pack).toContain('"[data-badge-clear]"');
  });

  it("pins the strap at the page's top edge and lengthens it so the card rests 36px above the baseline", () => {
    const l = layout("hang", CELL, BOX);
    expect(l.anchorY).toBe(0);
    expect(l.segLen).toBeGreaterThan(LANYARD.segLen);
    const rope = LANYARD.segments * l.segLen;
    const bottom = (rope - HOLE.y + CARD.h) * l.scale;
    expect(Math.abs(bottom - (CELL.base - CELL_FIT.rise))).toBeLessThan(1);
    expect(Math.abs(rest(l).bottom - (CELL.base - CELL_FIT.rise))).toBeLessThan(1);
  });

  it("never makes the strap shorter than today's segment, so a short cell rests a little low", () => {
    const l = layout("hang", { ...CELL, base: 200 }, BOX);
    expect(l.anchorY).toBe(0);
    expect(l.segLen).toBe(LANYARD.segLen);
    expect(rest(l).bottom).toBeGreaterThan(200 - CELL_FIT.rise);
  });

  it("keeps today's strap while the cell is unmeasured", () => {
    expect(layout("hang", null, BOX).segLen).toBe(LANYARD.segLen);
  });

  it("hangs from above at the base size until the cell is measured", () => {
    const fallback = layout("hang", null, BOX);
    expect(fallback.visible).toBe(true);
    expect(fallback.scale).toBe(FALLBACK.scale);
    expect(fallback.anchorY).toBe(FALLBACK.anchorY);
    expect(fallback.anchorY).toBeLessThan(0);
    expect(fallback.anchorX * fallback.scale).toBeCloseTo(BOX.w / 2, 6);
  });

  it("sizes its world to the hero's box, so a drag stays on the first screen", () => {
    const { scale, w, h } = layout("hang", CELL, BOX);
    expect(w * scale).toBeCloseTo(BOX.w, 6);
    expect(h * scale).toBeCloseTo(BOX.h, 6);
  });

  it("lands the bubbles on the bottom panel, not the badge's edge", () => {
    expect(PANEL.h).toBe(98);
    expect(WINDOW.h).toBe(CARD.h - PANEL.h);
    expect(WINDOW.x).toBe(CARD.strip);
  });

  it("keeps the strap's constants equal to the lanyard's", () => {
    expect(STRAP.segments).toBe(LANYARD.segments);
    expect(STRAP.minSegLen).toBe(LANYARD.segLen);
  });

  it("the arm reaches the card's centre", () => {
    expect(LANYARD.armLen).toBe(CARD.h / 2 - HOLE.y);
  });

  it("places the portrait across the card at the photo's aspect", () => {
    expect(FIGURE.w / FIGURE.h).toBeCloseTo(starterPack.mascot.width / starterPack.mascot.height, 3);
    expect(FIGURE.x).toBe(0);
  });

  it("puts his face in the window right of the strip, above the panel, at the kitchen photo's crop", () => {
    // His face is at about 0.27 across and 0.395 down the photo (1173 x 1341).
    const face = { x: FIGURE.x + 0.27 * FIGURE.w, y: 0.395 * FIGURE.h };
    expect(face.x).toBeGreaterThanOrEqual(90);
    expect(face.x).toBeLessThanOrEqual(120);
    expect(face.x - 25).toBeGreaterThan(CARD.strip);
    expect(face.y).toBeLessThan(200);
    expect(face.y).toBeLessThan(WINDOW.h);
    // The flame (about 0.69 to 0.9 across) shows from where the card's edge cuts it.
    expect((CARD.w - FIGURE.x) / FIGURE.w).toBeGreaterThan(0.72);
  });

  it("covers the whole card, so no edge is left bare", () => {
    expect(FIGURE.x).toBeLessThanOrEqual(0);
    expect(FIGURE.x + FIGURE.w).toBeGreaterThanOrEqual(CARD.w);
    expect(FIGURE.h).toBeGreaterThanOrEqual(CARD.h);
  });
});
