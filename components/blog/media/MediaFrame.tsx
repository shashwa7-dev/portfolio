import type { ReactNode, Ref } from "react";
import type { FigureCount } from "@/components/blog/figures/Figure";

/** Reads a size written in MDX (`width="1200"`) and fails the build on anything else. */
export function dimension(value: unknown, key: string, where: string): number {
  const n = typeof value === "number" ? value : typeof value === "string" && /^\d+$/.test(value.trim()) ? Number(value) : NaN;
  if (!Number.isFinite(n) || n <= 0) throw new Error(`${where}: ${key}="${String(value ?? "")}" must be a whole number of pixels`);
  return n;
}

/**
 * The one frame for a post's stills, GIFs and video: `--elevated`, a 1px
 * border, a 12px radius, a mono chip saying what it is, and a numbered
 * caption ("Image 1:", "Video 1:").
 */
export default function MediaFrame({
  count,
  caption,
  chip,
  aspect,
  frameRef,
  where,
  children,
}: {
  count: Exclude<FigureCount, "figure">;
  caption: string;
  chip?: string;
  aspect?: { width: number; height: number };
  frameRef?: Ref<HTMLDivElement>;
  /** Who is asking, for the build error: `<Still src="...">`. */
  where: string;
  children: ReactNode;
}) {
  if (typeof caption !== "string" || !caption.trim()) {
    throw new Error(`${where}: caption="..." is required and states its point`);
  }
  return (
    <figure className="post-fig" data-count={count}>
      <div ref={frameRef} className="post-media" style={aspect ? { aspectRatio: `${aspect.width} / ${aspect.height}` } : undefined}>
        {children}
        {chip ? <span className="post-media-chip">{chip}</span> : null}
      </div>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}
