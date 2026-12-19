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
  where = "<Figure>",
  bare = false,
}: {
  caption: string;
  children?: ReactNode;
  count?: FigureCount;
  /** Who is asking, for the build error: `Flow "Title"`. */
  where?: string;
  /** The children draw their own card (a drawn figure's `DrawIn`, with its foot inside it). */
  bare?: boolean;
}) {
  if (typeof caption !== "string" || !caption.trim()) {
    throw new Error(`${where}: caption="..." is required and states the figure's point`);
  }
  return (
    <figure className="post-fig" data-count={count}>
      {bare ? children : <div className={FIGURE_CARD}>{children}</div>}
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

/** A data figure: its drawing in the one card, with the count, the draw-in and its Replay and speed. */
export function DrawnFigure({
  caption,
  where,
  count,
  children,
}: {
  caption: string;
  where: string;
  /** A short count from the data for the card's foot: "4 steps". */
  count: string;
  children?: ReactNode;
}) {
  return (
    <Figure caption={caption} where={where} bare>
      <DrawIn count={count}>{children}</DrawIn>
    </Figure>
  );
}

/** Both layouts of one SVG drawing, wide from `sm` and narrow below it. */
export function SvgPair({ title, wide, narrow }: { title: string; wide: Layout; narrow: Layout }) {
  return (
    <>
      <FigureSvg layout={wide} title={title} variant="wide" />
      <FigureSvg layout={narrow} title={title} variant="narrow" />
    </>
  );
}
