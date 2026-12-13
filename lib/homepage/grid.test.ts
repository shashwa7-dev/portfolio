import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { HERO, cellAt, fitInk, fitMark, focusAt, heroCols, matrixPitch, scrollEdges, tipOver } from "./grid";
import { ROWS } from "./timeline";

const W = 1440;
const cols = heroCols(W); // [0, 436.32, 770.88, 1105.44, 1440]
const rows = [0, 270, 450, 576, 805.5, 900];

describe("grid maths", () => {
  it("fits the ink, not the box, between two lines", () => {
    const ink = { left: -4, right: 796 };
    const { size, x } = fitInk(ink, 200, 454, 673);
    expect(x - (ink.left * size) / 200).toBeCloseTo(454);
    expect(x + (ink.right * size) / 200).toBeCloseTo(673);
  });

  it("puts the spine at L1 and three equal content columns after it", () => {
    expect(cols.map((c) => Math.round(c * 100) / 100)).toEqual([0, 436.32, 770.88, 1105.44, 1440]);
    expect(heroCols(1024)[1]).toBeCloseTo(HERO.spine * 1024, 9);
  });

  it("fits the wordmark from the spine's pad and the tag to the right margin", () => {
    const m = { ink: { left: -12, right: 718 }, tagWidthAt100: 495 };
    const box = { from: 454, to: 1422, gap: 32, maxSize: 1000 };
    const { word, tag } = fitMark(m, box);
    const wordEnd = word.x + (m.ink.right * word.size) / 200;
    const tagEnd = tag.x + (m.tagWidthAt100 * tag.size) / 100;
    expect(word.x - (m.ink.left * word.size) / 200).toBeCloseTo(box.from, 6);
    expect(Math.abs(tagEnd - box.to)).toBeLessThan(1);
    expect(tag.x - wordEnd).toBeGreaterThanOrEqual(31);
    expect(tag.x - wordEnd).toBeLessThanOrEqual(33);
    expect(tag.size).toBe(Math.round(HERO.tagRatio * word.size));
    expect(tag.weight).toBe(300);
  });

  it("caps the wordmark by the row's height and widens the gap instead", () => {
    const m = { ink: { left: -12, right: 718 }, tagWidthAt100: 495 };
    const box = { from: 454, to: 1422, gap: 32, maxSize: 120 };
    const { word, tag } = fitMark(m, box);
    expect(word.size).toBe(120);
    expect(word.x - (m.ink.left * word.size) / 200).toBeCloseTo(box.from, 6);
    expect(Math.abs(tag.x + (m.tagWidthAt100 * tag.size) / 100 - box.to)).toBeLessThan(1);
    expect(tag.x - (word.x + (m.ink.right * word.size) / 200)).toBeGreaterThan(32);
    expect(tag.size).toBe(Math.round(HERO.tagRatio * 120));
  });

  it("never lets the rounded tag eat into the gap", () => {
    const m = { ink: { left: -12, right: 718 }, tagWidthAt100: 495 };
    // A size whose tag, 0.21 of it, is just past x.5, so it rounds up and the tag widens.
    const perPx = (m.ink.left + m.ink.right) / 200 + (m.tagWidthAt100 * HERO.tagRatio) / 100;
    const box = { from: 0, to: 32 + perPx * (40.51 / HERO.tagRatio), gap: 32, maxSize: 1000 };
    const { word, tag } = fitMark(m, box);
    expect(tag.size).toBe(41);
    expect(tag.x - (word.x + (m.ink.right * word.size) / 200)).toBeGreaterThanOrEqual(box.gap - 1e-9);
    expect(word.x - (m.ink.left * word.size) / 200).toBeCloseTo(box.from, 6);
    expect(Math.abs(tag.x + (m.tagWidthAt100 * tag.size) / 100 - box.to)).toBeLessThan(1e-9);
  });

  it("lightens the tag only from 28px", () => {
    const m = { ink: { left: -12, right: 718 }, tagWidthAt100: 495 };
    const box = { from: 0, to: 2000, gap: 32 };
    // 0.21 * 133 = 27.93 rounds to 28; 0.21 * 130 = 27.3 rounds to 27.
    expect(fitMark(m, { ...box, maxSize: 133 }).tag).toMatchObject({ size: 28, weight: 300 });
    expect(fitMark(m, { ...box, maxSize: 130 }).tag).toMatchObject({ size: 27, weight: 400 });
  });

  it("snaps the highlight to the cell under the pointer", () => {
    const identity = { x0: 0, x1: cols[1], y0: 0, y1: 450 };
    expect(cellAt(100, 100, cols, rows)).toEqual(identity);
    expect(cellAt(100, 400, cols, rows)).toEqual(identity);
    const wordmark = { x0: cols[1], x1: 1440, y0: 0, y1: 270 };
    expect(cellAt(500, 100, cols, rows)).toEqual(wordmark);
    expect(cellAt(1300, 100, cols, rows)).toEqual(wordmark);
    const lede = { x0: cols[1], x1: cols[3], y0: 270, y1: 450 };
    expect(cellAt(500, 300, cols, rows)).toEqual(lede);
    expect(cellAt(900, 300, cols, rows)).toEqual(lede);
    expect(cellAt(1200, 300, cols, rows)).toEqual({ x0: cols[3], x1: 1440, y0: 270, y1: 450 });
    const key = { x0: 0, x1: cols[1], y0: 450, y1: 805.5 };
    expect(cellAt(100, 500, cols, rows)).toEqual(key);
    expect(cellAt(100, 700, cols, rows)).toEqual(key);
  });

  it("keeps each stat cell alone and the timeline as one", () => {
    expect(cellAt(600, 500, cols, rows)).toEqual({ x0: cols[1], x1: cols[2], y0: 450, y1: 576 });
    expect(cellAt(900, 500, cols, rows)).toEqual({ x0: cols[2], x1: cols[3], y0: 450, y1: 576 });
    expect(cellAt(1200, 500, cols, rows)).toEqual({ x0: cols[3], x1: 1440, y0: 450, y1: 576 });
    const timeline = { x0: cols[1], x1: 1440, y0: 576, y1: 805.5 };
    expect(cellAt(600, 700, cols, rows)).toEqual(timeline);
    expect(cellAt(1300, 700, cols, rows)).toEqual(timeline);
  });

  it("gives the strip no cell, and edges to the cell they start", () => {
    expect(cellAt(500, 850, cols, rows)).toBeNull();
    expect(cellAt(500, rows[4], cols, rows)).toBeNull();
    expect(cellAt(cols[1], 100, cols, rows)).toEqual({ x0: cols[1], x1: 1440, y0: 0, y1: 270 });
    expect(cellAt(cols[3], 500, cols, rows)).toEqual({ x0: cols[3], x1: 1440, y0: 450, y1: 576 });
  });

  it("picks the stat under the pointer, in the stats row only", () => {
    const g = { cols, rows };
    expect(focusAt(cols[1], 500, g)).toBe("reach");
    expect(focusAt(cols[2] - 1, 500, g)).toBe("reach");
    expect(focusAt(cols[2], 500, g)).toBe("ship");
    expect(focusAt(cols[3] - 1, 500, g)).toBe("ship");
    expect(focusAt(cols[3], 500, g)).toBe("years");
    expect(focusAt(W - 1, 500, g)).toBe("years");
    expect(focusAt(300, 500, g)).toBeNull(); // left of the spine
    expect(focusAt(600, rows[2], g)).toBe("reach");
    expect(focusAt(600, rows[2] - 1, g)).toBeNull();
    expect(focusAt(600, rows[3], g)).toBeNull();
    expect(focusAt(600, 700, g)).toBeNull();
  });

  it("fits the matrix to its row: a month a cell, ROWS cells high at most", () => {
    expect(matrixPitch(1000, 133, 60)).toBeCloseTo(133 / ROWS, 9);
    expect(matrixPitch(1000, 133, 60)).toBeCloseTo(133 / 8, 9);
    expect(matrixPitch(600, 400, 60)).toBe(10);
    expect(matrixPitch(1000, 100, 60, 4)).toBe(1000 / 60);
    expect(matrixPitch(1000, 40, 60, 4)).toBe(10);
  });

  it("tells which ends of the phone timeline are reached, within 2px", () => {
    expect(scrollEdges(0, 600, 300)).toEqual({ atStart: true, atEnd: false });
    expect(scrollEdges(2, 600, 300)).toEqual({ atStart: true, atEnd: false });
    expect(scrollEdges(3, 600, 300)).toEqual({ atStart: false, atEnd: false });
    expect(scrollEdges(298, 600, 300)).toEqual({ atStart: false, atEnd: true });
    expect(scrollEdges(297, 600, 300)).toEqual({ atStart: false, atEnd: false });
    expect(scrollEdges(0, 300, 300)).toEqual({ atStart: true, atEnd: true }); // nothing to scroll
  });

  it("puts a tapped dot's tooltip above it, inside the scroller", () => {
    const box = { x0: 20, x1: 370 };
    const tip = { w: 160, h: 50 };
    const dot = (x: number, y: number) => ({ x0: x - 2, x1: x + 2, y0: y - 2, y1: y + 2 });
    expect(tipOver(dot(200, 300), tip, box, 1000)).toEqual({ left: 120, top: 240 });
    expect(tipOver(dot(30, 300), tip, box, 1000).left).toBe(28); // held off the left edge
    expect(tipOver(dot(360, 300), tip, box, 1000).left).toBe(202); // and the right
    expect(tipOver(dot(200, 40), tip, box, 1000).top).toBe(50); // below when there is no room above
    // Never off the left edge, even in a scroller narrower than the tooltip.
    expect(tipOver(dot(60, 300), { w: 400, h: 50 }, box, 1000).left).toBe(28);
  });

  it("keeps a tapped dot's tooltip inside the viewport on both edges", () => {
    // A 320px phone: the scroller runs between the margin lines (17 to 303)
    // and the tooltip can be 100vw - 16px wide.
    const box = { x0: 17, x1: 303 };
    const tip = { w: 304, h: 50 };
    const dot = (x: number) => ({ x0: x - 2, x1: x + 2, y0: 298, y1: 302 });
    for (const x of [20, 160, 300]) {
      const { left } = tipOver(dot(x), tip, box, 320);
      expect(left).toBeGreaterThanOrEqual(8);
      expect(left + tip.w).toBeLessThanOrEqual(312);
    }
    // A narrower tooltip still keeps to the scroller first.
    expect(tipOver(dot(20), { w: 160, h: 50 }, box, 320).left).toBe(25);
    expect(tipOver(dot(300), { w: 160, h: 50 }, box, 320).left).toBe(135);
  });

  describe("keeps the CSS grid on the same fractions", () => {
    const css = readFileSync("app/globals.css", "utf8");
    const esc = (t: string) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    /** The bodies of every rule whose selector, on its own line, is exactly `selector`. */
    const rules = (selector: string) =>
      [...css.matchAll(new RegExp(`(?:^|\\n)[ \\t]*${esc(selector)} \\{([^}]*)\\}`, "g"))].map((m) => m[1]);
    const pct = (n: number) => `${Math.round(n * 1000) / 10}%`;
    const hero = rules(".home-hero").find((b) => b.includes("--hero-h:")) ?? "";

    it("lays the spine and three equal columns, the sections on the same L1", () => {
      expect(pct(HERO.spine)).toBe("30.3%");
      expect(hero).toContain(`grid-template-columns: ${pct(HERO.spine)} repeat(3, minmax(0, 1fr));`);
      // The sections below draw L1 on the same fraction (HomeSection.tsx).
      expect(css).toContain(`grid-template-columns: ${pct(HERO.spine)} minmax(0, 1fr);`);
    });

    it("sizes the rows from --hero-h, the stats row floored, the timeline taking the rest", () => {
      const r = HERO.rows;
      expect(hero).toContain(`--hero-h: max(100dvh, ${HERO.minHeight}px);`);
      expect(hero).toContain(
        `grid-template-rows: calc(var(--hero-h) * ${r.mark}) calc(var(--hero-h) * ${r.lede}) max(calc(var(--hero-h) * ${r.stats}), ${HERO.statsMin}px) minmax(0, 1fr) calc(var(--hero-h) * ${r.strip});`,
      );
    });

    it("fits a numeral, the gap and a two-line evidence in the stats row of the shortest screen", () => {
      // 1024x640: the row is its 120px floor, less the cell's 1px bottom border and a --pad above and below.
      const row = Math.max(640 * HERO.rows.stats, HERO.statsMin);
      const pad = Math.min(HERO.pad * 1024, HERO.padMax);
      const room = row - 1 - 2 * pad;
      const lh = (sel: string, prop = "line-height") => {
        const m = rules(sel).join("\n").match(new RegExp(`(?<![\\w-])${prop}:\\s*([\\d.]+)`));
        if (!m) throw new Error(`${prop} not found for ${sel}`);
        return Number(m[1]);
      };
      const cfg = readFileSync("tailwind.config.ts", "utf8");
      const metaLh = Number(cfg.match(/meta:\s*\['var\(--fs-meta\)',\s*\{ lineHeight: '([\d.]+)' \}/)?.[1]);
      const numLh = Number(cfg.match(/numeral:\s*\['var\(--fs-numeral\)',\s*\{ lineHeight: '([\d.]+)' \}/)?.[1]);
      const evidenceLh = lh(".stat-evidence");
      expect(metaLh).toBe(1.4);
      expect(css).toContain("--fs-numeral: 52px;");
      expect(css).toContain("--fs-meta: 12px;");
      const need = 52 * numLh + 8 + 2 * 12 * evidenceLh; // numeral, --s-1, two evidence lines
      expect(room - need).toBeGreaterThanOrEqual(2);
    });

    it("is exactly one screen tall: it never grows, and clips without scrolling", () => {
      expect(hero).toMatch(/(?<![\w-])height: var\(--hero-h\);/);
      expect(hero).toContain("overflow-y: clip;");
      expect(hero).not.toMatch(/min-height/);
    });

    it("fits the matrix to its row: the timeline cell is a size container", () => {
      expect(css).toContain(`--mx-pitch: min(100cqw / var(--months), 100cqh / ${ROWS});`);
      expect(rules(".home-hero .matrix-area").some((b) => b.includes("container-type: size;"))).toBe(true);
      const page = readFileSync("components/home/Hero.tsx", "utf8");
      expect(page).toMatch(/data-cell="timeline"[^>]*>\s*<Matrix/);
    });

    it("leaves no old cell, rule cell or L3 behind", () => {
      for (const gone of ["data-rule", 'data-cell="contact"', 'data-cell="tag"', "gap-left", "gap-mid", 'data-cell="stats"']) {
        expect(css, gone).not.toContain(gone);
      }
      for (const body of rules(".home-hero .matrix")) expect(body).not.toContain("background-position");
    });

    it("separates the stats with the first two cells' right borders", () => {
      const right = (stat: string) => {
        const body = rules(`.home-hero > [data-stat="${stat}"]`).join("");
        const widths = body.match(/border-width: ([^;]+);/)?.[1].split(/\s+/) ?? [];
        return widths[1];
      };
      expect(right("reach")).toBe("1px");
      expect(right("ship")).toBe("1px");
      expect(right("years")).toBe("0");
    });

    it("divides the lede from the index with the lede's right border", () => {
      const bodies = rules('.home-hero > [data-cell="lede"]').filter((b) => b.includes("border-width"));
      expect(bodies.length).toBeGreaterThan(0);
      for (const body of bodies) {
        const widths = body.match(/border-width: ([^;]+);/)?.[1].split(/\s+/) ?? [];
        expect(widths[1]).toBe("1px");
      }
    });

    it("wraps a long evidence line right-aligned inside its stat cell", () => {
      const evidence = rules(".stat-evidence").join("");
      expect(evidence).toContain("text-align: right;");
      expect(evidence).toContain("overflow-wrap: anywhere;");
    });

    it("keeps the key in the key cell, on the timeline's bottom, its first line rendered", () => {
      const key = rules(".home-hero .matrix-key").join("");
      expect(key).toMatch(/(?<![\w-])bottom: var\(--pad\);/);
      // The matrix sits a pad above the strip too.
      expect(rules(".home-hero .matrix-area").some((b) => b.includes("padding: 0 var(--pad) var(--pad);"))).toBe(true);
      // 100% is the timeline cell (L1 to the edge): this is the key cell less a pad each side.
      expect(key).toContain(
        `width: calc(100% * ${HERO.spine} / ${(1 - HERO.spine).toFixed(3)} - 2 * var(--pad));`,
      );
      expect(readFileSync("components/home/Matrix.tsx", "utf8")).toMatch(/matrix-key-title[^>]*>\{startYear\} to now</);
    });

    it("starts the 1M+ leader inside the timeline cell, under the stats", () => {
      expect(rules(".matrix-leader").join("")).toContain("top: var(--s-1);");
    });

    describe("the phone first screen (below 1024px), in reading order", () => {
      /** The bodies of every `@media (width < 1024px)` block, joined: the phone rules only. */
      const phoneCss = (() => {
        const out: string[] = [];
        const at = /@media \(width < 1024px\) \{/g;
        for (let m = at.exec(css); m; m = at.exec(css)) {
          let depth = 1;
          let j = m.index + m[0].length;
          while (j < css.length && depth > 0) {
            if (css[j] === "{") depth++;
            else if (css[j] === "}") depth--;
            j++;
          }
          out.push(css.slice(m.index + m[0].length, j - 1));
        }
        return out.join("\n");
      })();
      const phone = (selector: string) =>
        [...phoneCss.matchAll(new RegExp(`(?:^|\\n)[ \\t]*${esc(selector)} \\{([^}]*)\\}`, "g"))].map((m) => m[1]).join("\n");
      const widths = (body: string) => body.match(/border-width: ([^;]+);/)?.[1].split(/\s+/);

      it("is one column in the phone width, three across only for the stats, with no margin lines", () => {
        const body = phone(".home-hero");
        expect(body).toContain("max-width: var(--phone-max);");
        expect(body).toContain("grid-template-columns: repeat(3, minmax(0, 1fr));");
        expect(body).not.toMatch(/background/);
        expect(phoneCss).not.toContain("--line-in");
        // Every cell but a stat spans the whole column.
        expect(phone(".home-hero > .home-cell")).toContain("grid-column: 1 / -1;");
        expect(phone(".home-hero > [data-stat]")).toContain("grid-column: auto;");
      });

      it("draws a full-width hairline under each cell, none under the identity cell", () => {
        expect(widths(phone(".home-hero > .home-cell"))).toEqual(["0", "0", "1px", "0"]);
        // The identity cell and its buttons are one group: no line between them. The line
        // before the wordmark row is the wordmark cell's own top edge.
        expect(widths(phone('.home-hero > [data-cell="identity"]'))).toEqual(["0"]);
        expect(widths(phone('.home-hero > [data-cell="wordmark"]'))).toEqual(["1px", "0"]);
      });

      it("lays the buttons out in a wrapping flex row, each growing to share it (phones)", () => {
        const pair = phone(".hero-ctas");
        expect(pair).toContain("display: flex;");
        expect(pair).toContain("flex-wrap: wrap;");
        const kids = phone(".hero-ctas > *");
        expect(kids).toContain("flex-grow: 1;");
        expect(kids).toContain("flex-basis: 0;");
        expect(kids).not.toMatch(/flex:|flex-shrink/);
        // No min-width: 0, so a refused copy's address keeps its own width and wraps the pair to two rows.
        expect(kids).not.toMatch(/min-width/);
        // From 1024px the pair stacks again.
        expect(css).toMatch(/@media \(width >= 1024px\) \{[^@]*?\.hero-ctas \{[^}]*flex-direction: column;/);
        const tsx = readFileSync("components/home/GetInTouch.tsx", "utf8");
        expect(tsx).toContain("hero-ctas");
        expect(tsx).toContain("data-badge-clear");
      });

      it("gives the copy and mail buttons the same size, at every width", () => {
        const tsx = readFileSync("components/home/GetInTouch.tsx", "utf8");
        expect(tsx).toMatch(/<CopyEmailButton size="default"/);
        // The mail Button takes the Button's default size: no size prop on it.
        expect(tsx).toMatch(/<Button asChild>/);
        expect(readFileSync("components/ui/button.tsx", "utf8")).toMatch(/size: "default",/);
      });

      it("keeps the clock and Open to work on one line below 1024px", () => {
        const tsx = readFileSync("components/home/Identity.tsx", "utf8");
        expect(tsx).not.toMatch(/max-lg:|lg:block|lg:hidden/);
        expect(tsx).toContain("<IstClock />");
        expect(tsx).toContain("Open to work");
      });

      it("lays the index as a 2 x 2 of cells at least 52px tall, hairlines between", () => {
        expect(phone('.home-hero [data-cell="index"] ul')).toContain("grid-template-columns: 1fr 1fr;");
        expect(phone('.home-hero [data-cell="index"] a')).toContain("min-height: calc(52 * var(--kpx));");
        expect(phone('.home-hero [data-cell="index"] li:nth-child(odd)')).toContain("border-right-width: 1px;");
        expect(phone('.home-hero [data-cell="index"] li:nth-child(-n + 2)')).toContain("border-bottom-width: 1px;");
        expect(css).not.toContain("--phone-index-row");
        expect(readFileSync("components/home/HeroIndex.tsx", "utf8")).not.toContain("phone-index-row");
      });

      it("lays the three stats across, a left hairline from the second, the numeral right-aligned", () => {
        expect(phone(".home-hero > [data-stat] + [data-stat]")).toContain("border-left-width: 1px;");
        expect(phone(".home-hero > [data-stat]")).toContain("align-items: flex-end;");
        expect(phone(".home-hero .stat-caption")).toContain("white-space: nowrap;");
      });

      it("keeps the reading order in the markup", () => {
        const hero = readFileSync("components/home/Hero.tsx", "utf8");
        const at = (t: string) => hero.indexOf(t);
        const order = ['data-cell="identity"', "<Wordmark", 'data-cell="lede"', 'data-cell="index"', "<Stats", 'data-cell="timeline"', 'data-cell="strip"'];
        for (let i = 1; i < order.length; i++) expect(at(order[i - 1]), order[i]).toBeLessThan(at(order[i]));
      });

      it("sets the strip's words at 48% of its 28k height", () => {
        expect(phone(".home-hero .strip-set")).toContain("font-size: calc(28 * var(--kpx) * 0.48);");
        expect(phone('.home-hero > [data-cell="strip"]')).toContain("height: var(--phone-strip);");
        expect(css).toContain("--phone-strip: calc(28 * var(--kpx));");
      });
    });

    it("keeps the footer's cells and the one gutter", () => {
      // The site footer's four cells (Footer.tsx): the spine, then three equal columns, as the hero.
      // Elsewhere's longest line ("Email" + the address, about 188px) fits a third at 1024px (207px inside the padding).
      expect(css).toContain(`grid-template-columns: ${pct(HERO.spine)} repeat(3, minmax(0, 1fr));`);
      expect(css).not.toContain("30.3% 17.7% 26.5% 25.5%");
      // Its lines are each cell's right border, as in the hero and the sections, so
      // they continue them with no 1px jog (a next cell's left border would not).
      expect(css).toMatch(/\.site-footer-cell:not\(\[data-cell="extras"\]\) \{\s*border-right: 1px solid var\(--line\);/);
      expect(css).not.toMatch(/\.site-footer-cell \+ \.site-footer-cell/);
      // One gutter, declared once for the first screen, the sections and the footer.
      expect(css).toMatch(
        new RegExp(`\\.home-hero,\\s*\\.home-section,\\s*\\.site-footer \\{\\s*--pad: min\\(${HERO.pad * 100}vw, ${HERO.padMax}px\\);`),
      );
      expect(css.match(/--pad:/g)).toHaveLength(1);
    });
  });
});

describe("the 1600px sheet (spec 2026-12-11-intro-two-column, Max width)", () => {
  const css = readFileSync("app/globals.css", "utf8");
  const layout = readFileSync("app/layout.tsx", "utf8");
  /** The body of the first rule whose selector is exactly `selector` (no nested braces). */
  const body = (selector: string, from = 0) => {
    const at = css.indexOf(`${selector} {`, from);
    expect(at, `${selector} is in globals.css`).toBeGreaterThan(-1);
    return css.slice(css.indexOf("{", at) + 1, css.indexOf("}", at));
  };

  it("has one token, one gutter capped at 20px", () => {
    expect(css).toMatch(/--sheet-max: 1600px;/);
    expect(css).toContain("--pad: min(1.25vw, 20px);");
    expect(css.match(/--pad:/g)).toHaveLength(1);
    expect(HERO.pad * 1600).toBe(HERO.padMax);
  });

  it("centres .sheet at the cap, with side hairlines only above it", () => {
    const sheet = body(".sheet");
    expect(sheet).toContain("max-width: var(--sheet-max);");
    expect(sheet).toContain("margin-inline: auto;");
    expect(sheet).not.toContain("border-inline");
    const above = css.indexOf("@media (width > 1600px)");
    expect(above).toBeGreaterThan(-1);
    expect(body(".sheet", above)).toContain("border-inline: 1px solid var(--line);");
  });

  it("wraps the page and the footer in a sheet each, the dock in neither", () => {
    expect(layout).toContain('<div className="sheet">{children}</div>');
    expect(layout).toMatch(/<div className="sheet">\s*<Footer \/>\s*<\/div>/);
    const sheets = [...layout.matchAll(/<div className="sheet">[\s\S]*?<\/div>/g)].map((m) => m[0]);
    expect(sheets).toHaveLength(2);
    for (const s of sheets) expect(s).not.toContain("<Navbar");
  });

  it("clips the page sideways at #top, so nothing thrown past the edge scrolls it", () => {
    expect(body("#top")).toContain("overflow-x: clip;");
  });

  it("keeps the strip inside the sheet: no bleed layer, no clip-path, no viewport widths (Shashwat, 2026-12-12)", () => {
    const cell = body('.home-hero > [data-cell="strip"]');
    expect(cell).toContain("grid-area: 5 / 1 / 6 / 5;");
    expect(cell).not.toMatch(/clip-path|100vmax|100vw/);
    expect(css).not.toContain('[data-cell="strip"]::before');
    const stripRules = [...css.matchAll(/[^{}]*\.strip[^{}]*\{[^}]*\}/g)].map((m) => m[0]).join("\n");
    expect(stripRules).not.toMatch(/100vw|100vmax/);
  });

  it("clips the hero vertically, never as a scroll container", () => {
    const hero = css.match(/\.home-hero \{[^}]*--hero-h:[^}]*\}/)?.[0] ?? "";
    expect(hero).toContain("overflow-y: clip;");
    expect(hero).not.toMatch(/overflow-x: (?!visible)/);
  });
});
