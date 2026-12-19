import { glyph, glyphAccent } from "@/lib/glyph";
import { cn } from "@/lib/utils";

/** Geometry in viewBox units (160 x 100, so the card is 8:5). */
const CELL = 11;
const GAP = 6;
const INSET = 16;
const TOP = 100 - INSET - (CELL * 3 + GAP * 2);

/**
 * A post's thumbnail: the section glyph hashed from its slug, drawn large in
 * the lower left of a paper card, with one lit dot in the accent. Every post
 * gets one with no drawing, and the same slug always gets the same mark.
 * Used by the `/blogs` list and the top of a post; the `/og` card draws the
 * same pattern from the same hash.
 */
export default function PostGlyph({ slug, className }: { slug: string; className?: string }) {
  const accent = glyphAccent(slug);
  return (
    <svg
      aria-hidden
      viewBox="0 0 160 100"
      className={cn("aspect-[8/5] rounded-lg bg-elevated", className)}
    >
      {glyph(slug).map((on, i) => (
        <circle
          key={i}
          cx={INSET + (i % 3) * (CELL + GAP) + CELL / 2}
          cy={TOP + Math.floor(i / 3) * (CELL + GAP) + CELL / 2}
          r={CELL / 2}
          className={i === accent ? "fill-signal" : "fill-foreground"}
          opacity={i === accent ? 1 : on ? 0.85 : 0.1}
        />
      ))}
    </svg>
  );
}
