import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { breeze, cardPose, createLanyard, LANYARD, stepLanyard } from "./lanyard";
import { HERO } from "@/lib/homepage/grid";
import { CARD, CELL_FIT, FALLBACK, FIGURE, FIGURE_EXTENSION, HOLE, STRAP, WINDOW, layout } from "./layout";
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

  /**
   * The furthest the card's corners (tilt included) go either side while the
   * breeze swings it for two minutes, CSS px: the real physics on the layout's
   * own strap, anchored where the layout puts it.
   */
  const swing = (l: ReturnType<typeof layout>) => {
    const p = { ...LANYARD, segLen: l.segLen };
    const s = createLanyard({ x: l.anchorX, y: l.anchorY }, 0, p);
    let left = Infinity, right = -Infinity;
    for (let i = 0; i < Math.round(120 / STEP); i++) {
      stepLanyard(s, STEP, null, p, breeze(i * STEP, l.segLen));
      if (i * STEP < 5) continue;
      const { angle } = cardPose(s);
      for (const dx of [-1, 1]) for (const dy of [-1, 1]) {
        const x = (s.arm.x + (dx * CARD.w) / 2 * Math.cos(angle) - (dy * CARD.h) / 2 * Math.sin(angle)) * l.scale;
        left = Math.min(left, x);
        right = Math.max(right, x);
      }
    }
    return { left, right };
  };
  const width = (l: ReturnType<typeof layout>) => CARD.w * l.scale;

  /**
   * The hero's identity cell at the two test screens, estimated from the CSS: L1 is 30.3% of the width, `base` is
   * half the hero's height (rows 1 and 2: 0.3 + 0.2). `clear` is --pad (1.25vw) plus the widest block: the copy
   * button, 19 mono characters at 12px (about 7.2px each, 137) + its icon and gap (about 24) + sm padding (24),
   * about 185; the clock line "10:42 IST · ● Open to work", 26 mono characters, about 187. Both are estimates, which is why 205 and 208 carry a few pixels over.
   */
  const SCREEN_1280 = { left: 0, right: 387.84, base: 400, clear: 203 };
  const SCREEN_1440 = { left: 0, right: 436.32, base: 450, clear: 206 };

  it("is a visibly larger card: about 135px or more at 1280x800 and 160px or more at 1440x900 (estimated cells)", () => {
    expect(width(layout("hang", SCREEN_1280, { w: 1280, h: 800 }))).toBeGreaterThanOrEqual(135);
    expect(width(layout("hang", SCREEN_1440, BOX))).toBeGreaterThanOrEqual(160);
  });

  it("keeps the whole swing, corners and tilt included, between the buttons and L1", () => {
    for (const cell of [SCREEN_1280, SCREEN_1440, { ...CELL, clear: 180 }, { ...CELL, clear: 250 }, { ...CELL, clear: 270 }]) {
      const l = layout("hang", cell, BOX);
      expect(l.visible).toBe(true);
      const { left, right } = swing(l);
      expect(left).toBeGreaterThanOrEqual(cell.clear + CELL_FIT.gap - 1);
      expect(right).toBeLessThanOrEqual(cell.right - CELL_FIT.inset + 1);
    }
  });

  it("uses the room: the swing reaches within 3px of a margin and the next pixel of width would not fit", () => {
    const cell = SCREEN_1440;
    const l = layout("hang", cell, BOX);
    const { left, right } = swing(l);
    expect(Math.min(left - (cell.clear + CELL_FIT.gap), cell.right - CELL_FIT.inset - right)).toBeLessThan(8);
    // Room, not the cap, sets the size here.
    expect(width(l)).toBeLessThan(CELL_FIT.maxWidth);
  });

  it("shrinks to fit a tighter span", () => {
    const roomy = width(layout("hang", CELL, BOX));
    const tight = width(layout("hang", { ...CELL, clear: 250 }, BOX));
    expect(tight).toBeLessThan(roomy);
    expect(tight).toBeGreaterThanOrEqual(CELL_FIT.minWidth);
  });

  it("is hidden when less than the minimum width is left, at the base scale, and just fits at the edge", () => {
    const l = layout("hang", { ...CELL, clear: 330 }, BOX);
    expect(l.visible).toBe(false);
    expect(l.scale).toBe(FALLBACK.scale);
    expect(Number.isFinite(l.anchorX) && Number.isFinite(l.anchorY)).toBe(true);
    let clear = 200;
    while (layout("hang", { ...CELL, clear: clear + 1 }, BOX).visible) clear++;
    const edge = layout("hang", { ...CELL, clear }, BOX);
    expect(width(edge)).toBeCloseTo(CELL_FIT.minWidth, 6);
    expect(layout("hang", { ...CELL, clear: clear + 1 }, BOX).visible).toBe(false);
  });

  it("is at most 180px wide, and 60% of a narrow cell", () => {
    expect(CELL_FIT.maxWidth).toBe(180);
    expect(width(layout("hang", { left: 0, right: 900, base: 410, clear: 0 }, BOX))).toBeCloseTo(180, 6);
    expect(width(layout("hang", { left: 0, right: 160, base: 410, clear: 0 }, BOX))).toBeCloseTo(96, 6);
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

  it("keeps the window as the rest of the card, right of the strip", () => {
    expect(WINDOW).toEqual({ x: CARD.strip, y: 0, w: CARD.w - CARD.strip, h: CARD.h });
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

  describe("the No plan B photo (735 x 1029, 100 px mirrored on at the left)", () => {
    const k = FIGURE.h / 1029; // card units per photo pixel
    const at = (fx: number, fy: number) => ({ x: FIGURE.x + (FIGURE_EXTENSION + fx * 735) * k, y: fy * 1029 * k });

    it("puts his face in the window's upper part", () => {
      const face = at(0.47, 0.2);
      expect(face.x - 25).toBeGreaterThan(CARD.strip);
      expect(face.x + 25).toBeLessThan(CARD.w);
      expect(face.y).toBeLessThan(WINDOW.h / 2);
    });

    it("keeps every letter of the sign inside the window, 6 units from each edge", () => {
      const left = at(0.136, 0).x;
      const right = at(0.784, 0).x;
      expect(left).toBeGreaterThanOrEqual(CARD.strip + 6);
      expect(right).toBeLessThanOrEqual(CARD.w - 6);
    });

    it("keeps the lettering below the social chips and above the card's foot", () => {
      // The chips: top 8, three 52-unit boxes 2 apart, a chip inset 8 in each, so the last ends at 8 + 2 * 54 + 52 - 8.
      const chipsBottom = 8 + 2 * 54 + 52 - 8;
      expect(chipsBottom).toBe(160);
      expect(at(0, 0.491).y).toBeGreaterThan(chipsBottom);
      expect(at(0, 0.878).y).toBeLessThan(CARD.h);
    });

    it("hides the mirrored band under the strip", () => {
      expect(FIGURE.x + FIGURE_EXTENSION * k).toBeLessThan(CARD.strip);
    });
  });

  it("covers the whole card, so no edge is left bare", () => {
    expect(FIGURE.x).toBeLessThanOrEqual(0);
    expect(FIGURE.x + FIGURE.w).toBeGreaterThanOrEqual(CARD.w);
    expect(FIGURE.h).toBeGreaterThanOrEqual(CARD.h);
  });
});
