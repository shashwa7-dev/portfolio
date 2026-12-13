import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { HERO, fitInk, fitMark, heroCols } from "./grid";

const W = 1440;
const cols = heroCols(W); // [0, 436.32, 770.88, 1105.44, 1440]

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

    it("sizes the rows from --hero-h, with the timeline and stats sharing the rest", () => {
      const r = HERO.rows;
      expect(hero).toContain(`--hero-h: max(100dvh, ${HERO.minHeight}px);`);
      expect(hero).toContain(
        `grid-template-rows: calc(var(--hero-h) * ${r.mark}) calc(var(--hero-h) * ${r.lede}) minmax(0, ${r.timelineFr}fr) minmax(0, ${r.statsFr}fr) calc(var(--hero-h) * ${r.strip});`,
      );
    });

    it("is exactly one screen tall: it never grows, and clips without scrolling", () => {
      expect(hero).toMatch(/(?<![\w-])height: var\(--hero-h\);/);
      expect(hero).toContain("overflow-y: clip;");
      expect(hero).not.toMatch(/min-height/);
    });

    it("positions the pulse timeline above the stats", () => {
      expect(rules('.home-hero > [data-cell="timeline"]').join("")).toContain("grid-area: 3 / 2 / 4 / 5;");
      expect(rules('.home-hero > [data-stat="reach"]').join("")).toContain("grid-area: 4 / 2;");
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

    it("places the coffee invitation at the foot of the left column", () => {
      const card = rules(".home-hero > .sponsor-invite").join("");
      expect(card).toContain("grid-area: 4 / 1 / 5 / 2;");
      expect(card).toContain("align-self: end;");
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

      it("lays the three stats across, a left hairline from the second, the numeral centred", () => {
        expect(phone(".home-hero > [data-stat] + [data-stat]")).toContain("border-left-width: 1px;");
      });

      it("keeps the reading order in the markup", () => {
        const hero = readFileSync("components/home/Hero.tsx", "utf8");
        const at = (t: string) => hero.indexOf(t);
        const order = ['data-cell="identity"', "<Wordmark", 'data-cell="lede"', 'data-cell="index"', 'data-cell="timeline"', "<Stats", 'data-cell="strip"'];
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
