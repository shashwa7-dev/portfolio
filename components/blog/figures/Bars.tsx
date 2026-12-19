import type { ReactNode } from "react";
import { layoutBars, parseBars } from "@/lib/blog/figures/bars";
import { figureTitle } from "@/lib/blog/figures/parse";
import { DrawnFigure } from "./Figure";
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
  return <DrawnFigure where={`Bars "${name}"`} title={name} caption={caption} wide={layoutBars(data, "wide")} narrow={layoutBars(data, "narrow")} />;
}
