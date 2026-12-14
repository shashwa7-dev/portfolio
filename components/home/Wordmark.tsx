/**
 * "offcod8." and "/ creatives" in one cell, the first row right of the
 * spine, on one baseline at its foot: the wordmark's ink (not its box) from
 * the spine plus --pad, the tag ending on the right margin, at least --s-4
 * between, the tag `HERO.tagRatio` of the wordmark's size.
 *
 * The fit is all CSS (`.home-mark-row` in app/globals.css): the cell is a
 * query container, so the sizes are written in its cq units and are final at
 * first paint, whatever the font or the viewport, with nothing to measure or
 * re-fit afterwards. `fitMark` in lib/homepage/grid.ts is the reference
 * model and wordmark.test.ts holds the two equal. Decorative: the page's h1
 * carries the name.
 */
export default function Wordmark() {
  return (
    <div data-cell="wordmark" className="home-cell">
      <svg aria-hidden width="0" height="0" style={{ position: "absolute" }}>
        <defs>
          {["0.002 0.015", "0.004 0.03"].map((frequency, i) => (
            <filter
              key={frequency}
              id={i ? "wave-phone" : "wave"}
              primitiveUnits="objectBoundingBox"
            >
              <feTurbulence
                type="fractalNoise"
                baseFrequency={frequency}
                numOctaves={1}
                seed={7}
                result="noise"
              />
              <feDisplacementMap
                in="SourceGraphic"
                in2="noise"
                scale="0.042"
                xChannelSelector="R"
                yChannelSelector="G"
              />
            </filter>
          ))}
        </defs>
      </svg>
      <div aria-hidden className="home-mark-row">
        <span className="home-mark-word font-semibold tracking-wordmark text-foreground">
          <span className="mark-clean">
            offcod8<span className="text-signal">.</span>
          </span>
        </span>
        <span className="home-mark-tag italic text-muted-foreground">
          / creatives
        </span>
      </div>
    </div>
  );
}
