import { gridCount, layoutGrid, parseGrid } from "@/lib/blog/figures/grid";
import { figureTitle } from "@/lib/blog/figures/parse";
import { DrawnFigure, SvgPair } from "./Figure";

/**
 * One square per unit, the highlighted share in the accent, with its count:
 *
 * <Grid title="..." caption="..." total="48" highlight="12" label="sends" />
 */
export default function Grid({
  title,
  caption,
  total,
  highlight,
  label,
}: {
  title: string;
  caption: string;
  total: string;
  highlight?: string;
  label?: string;
}) {
  const name = figureTitle(title, "Grid");
  const data = parseGrid(name, { total, highlight, label });
  return (
    <DrawnFigure where={`Grid "${name}"`} caption={caption} count={gridCount(data)}>
      <SvgPair title={name} wide={layoutGrid(data, "wide")} narrow={layoutGrid(data, "narrow")} />
    </DrawnFigure>
  );
}
