import type { ReactNode } from "react";
import { figureTitle } from "@/lib/blog/figures/parse";
import { sequenceCount, layoutSequence, parseSequence } from "@/lib/blog/figures/sequence";
import { DrawnFigure, SvgPair } from "./Figure";
import { collectParts, partOutside } from "./parts";

/** A call between two actors: `<Message from="A" to="B" label="..." note="..." />`, `dashed` for maybe or async. */
export const Message = partOutside("Message", "Sequence");
/** Work one actor does on its own lifeline, numbered in order: `<Work on="B" label="..." note="..." />`. */
export const Work = partOutside("Work", "Sequence");

/**
 * Actors across the top, their lifelines, and the calls between them in
 * order. On phones it becomes a transcript down a rail:
 *
 * <Sequence title="..." caption="..." actors="Browser, Backend">
 *   <Message from="Browser" to="Backend" label="GET /nudges/active" />
 *   <Work on="Backend" label="read the account" note="plan, credits, milestones" />
 *   <Message from="Backend" to="Browser" label="the active list" dashed />
 * </Sequence>
 */
export default function Sequence({
  title,
  caption,
  actors,
  children,
}: {
  title: string;
  caption: string;
  actors: string;
  children?: ReactNode;
}) {
  const name = figureTitle(title, "Sequence");
  const data = parseSequence(name, actors, collectParts(children, [Message, Work], `Sequence "${name}"`));
  return (
    <DrawnFigure where={`Sequence "${name}"`} caption={caption} count={sequenceCount(data)}>
      <SvgPair title={name} wide={layoutSequence(data, "wide")} narrow={layoutSequence(data, "narrow")} />
    </DrawnFigure>
  );
}
