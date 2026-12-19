import type { ReactNode } from "react";
import { layoutFlow, parseFlow } from "@/lib/blog/figures/flow";
import { figureTitle, plural } from "@/lib/blog/figures/parse";
import { DrawnFigure, SvgPair } from "./Figure";
import { collectParts, partOutside } from "./parts";

/** One box of a `Flow`: `<Step label="..." note="..." />`, `branch` to hang it off the step before, `accent` for the one that matters. */
export const Step = partOutside("Step", "Flow");

/**
 * Numbered boxes joined by arrows, a row on wide screens and a column on
 * phones:
 *
 * <Flow title="..." caption="...">
 *   <Step label="Receive" note="the raw event" />
 *   <Step label="Retry" branch />
 *   <Step label="Dedupe" accent />
 * </Flow>
 */
export default function Flow({ title, caption, children }: { title: string; caption: string; children?: ReactNode }) {
  const name = figureTitle(title, "Flow");
  const steps = parseFlow(name, collectParts(children, [Step], `Flow "${name}"`).map((p) => p.props));
  return (
    <DrawnFigure where={`Flow "${name}"`} caption={caption} count={plural(steps.filter((s) => !s.branch).length, "step")}>
      <SvgPair title={name} wide={layoutFlow(steps, "wide")} narrow={layoutFlow(steps, "narrow")} />
    </DrawnFigure>
  );
}
