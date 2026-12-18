import { glyph } from "@/lib/glyph";

/**
 * The 3x3 dot-matrix glyph at the head of a section's label row, hashed from
 * the label. Shared by `SectionLabel` (/cv, /shelf, /swoopy) and the
 * homepage's `HomeSection`. Inside a `.section-head`, hovering ripples its
 * dots (globals.css); `--dot` is the diagonal index the ripple runs on.
 */
export default function SectionGlyph({ label }: { label: string }) {
  return (
    <span aria-hidden className="section-glyph grid shrink-0 grid-cols-3 gap-0.5 text-subtle">
      {glyph(label).map((on, i) => (
        <span
          key={i}
          data-on={on ? "" : undefined}
          // Diagonal order, so the ripple runs corner to corner.
          style={{ "--dot": Math.floor(i / 3) + (i % 3) } as React.CSSProperties}
          className="h-1 w-1 rounded-full bg-current"
        />
      ))}
    </span>
  );
}
