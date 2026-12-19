import type { ReactNode } from "react";
import { barsCount, layoutBars, parseBars } from "@/lib/blog/figures/bars";
import { figureTitle } from "@/lib/blog/figures/parse";
import { DrawnFigure, SvgPair } from "./Figure";
import { collectParts, partOutside } from "./parts";

/** One bar of a `Bars`: `<Bar label="..." value="1840" />`, `accent` for the one that matters. */
export const Bar = partOutside("Bar", "Bars");

/**
 * Horizontal bars with their values, one of them in the accent:
 *
 * <Bars title="..." caption="..." unit="ms">
 *   <Bar label="Before" value="1840" />
 *   <Bar label="After" value="210" accent />
 * </Bars>
 */
export default function Bars({ title, caption, unit, children }: { title: string; caption: string; unit?: string; children?: ReactNode }) {
  const name = figureTitle(title, "Bars");
  const data = parseBars(name, unit, collectParts(children, [Bar], `Bars "${name}"`).map((p) => p.props));
  return (
    <DrawnFigure where={`Bars "${name}"`} caption={caption} count={barsCount(data)}>
      <SvgPair title={name} wide={layoutBars(data, "wide")} narrow={layoutBars(data, "narrow")} />
    </DrawnFigure>
  );
}
