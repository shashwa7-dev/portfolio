import SectionGlyph from "@/components/layout/SectionGlyph";

/**
 * The section label row, shared by `Section` (/shelf, /swoopy, the homepage
 * sections not yet on the grid) and the /cv sheet's section heads, so the
 * two can never drift apart:
 *
 *   ⠿ WRITING · · · · · · · · · · · · · 02 →
 *
 * A 3x3 dot-matrix glyph hashed from the label (`SectionGlyph`), the label in
 * the dot face (`font-label`), a dotted leader, the section's place on the
 * page from a CSS counter (`.section-no`, so it renumbers itself), then an
 * optional action such as a link. Hovering the row ripples the glyph
 * (`.section-head` in globals.css).
 */

type Props = {
  label: string;
  /** The label's element: "h2" when it is the section's heading, "p" when a title follows. */
  as?: "h2" | "p";
  action?: React.ReactNode;
  className?: string;
};

export default function SectionLabel({ label, as: Tag = "h2", action, className = "" }: Props) {
  return (
    <div className={`section-head flex items-center gap-3 ${className}`}>
      <SectionGlyph label={label} />
      <Tag className="font-label label-section shrink-0 text-xs text-subtle">{label}</Tag>
      <span aria-hidden className="section-leader min-w-6 flex-1" />
      <span className="-ml-1 flex shrink-0 items-center gap-1">
        <span aria-hidden className="section-no font-label text-xs tabular-nums text-subtle" />
        {action}
      </span>
    </div>
  );
}
