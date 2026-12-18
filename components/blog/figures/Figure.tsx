import type { ReactNode } from "react";
import { FIGURE_CARD } from "@/components/common/figureCard";
import type { Layout } from "@/lib/blog/figures/marks";
import DrawIn from "./DrawIn";
import FigureSvg from "./FigureSvg";

export type FigureCount = "figure" | "video" | "image";

/**
 * A post's figure: the shared figure card, then a caption that CSS numbers in
 * page order ("Figure 2:", "Video 1:", "Image 1:"). The caption states the
 * takeaway, not the picture. Hand-drawn SVG goes straight inside.
 */
export default function Figure({
  caption,
  children,
  count = "figure",
}: {
  caption: string;
  children?: ReactNode;
  count?: FigureCount;
}) {
  if (typeof caption !== "string" || !caption.trim()) {
    throw new Error("<Figure>: every figure needs a caption that states its point");
  }
  return (
    <figure className="post-fig" data-count={count}>
      <div className={FIGURE_CARD}>{children}</div>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

/** A data figure: both layouts of one drawing in the frame, with the draw-in. */
export function DrawnFigure({
  title,
  caption,
  wide,
  narrow,
}: {
  title: string;
  caption: string;
  wide: Layout;
  narrow: Layout;
}) {
  return (
    <Figure caption={caption}>
      <DrawIn>
        <FigureSvg layout={wide} title={title} variant="wide" />
        <FigureSvg layout={narrow} title={title} variant="narrow" />
      </DrawIn>
    </Figure>
  );
}
