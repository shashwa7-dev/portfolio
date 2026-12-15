import Link from "next/link";
import SectionGlyph from "@/components/layout/SectionGlyph";

type Props = {
  id: string;
  title: string;
  /** A short mono count from the data: "3 roles", "3 latest", "3 of 6". */
  count?: string;
  children: React.ReactNode;
} & (
  | {
      /** Makes the whole label cell a link, with an arrow at the title row's end. */
      href: string;
      /** The link's accessible name ("All writing"). */
      linkLabel: string;
    }
  | { href?: never; linkLabel?: never }
);

/** The ↗ at the end of a linked section's title row. Decorative: the cell is the link. */
function Arrow() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.25}
      strokeLinecap="square"
      className="home-section-arrow text-foreground"
    >
      <path d="M9 23 23 9M11 9h12v12" />
    </svg>
  );
}

/**
 * A homepage section on the grid: a label cell (0 to L1) and a content cell
 * (L1 to the edge), a hairline on top ("Homepage sections" in globals.css).
 *
 * The label cell carries the section label row's pieces: the hashed glyph,
 * the section number (the page's `.section-no` counter, in mono here), a
 * dotted leader and the count, then the title in Doto at the bottom-left.
 * It is a `.section-head`, so hovering it ripples the glyph. With `href` the
 * whole cell is the link, named by `linkLabel`; the arrow is not a second
 * link. The content cell is a size container for the margin notes.
 */
export default function HomeSection({ id, title, count, href, linkLabel, children }: Props) {
  const head = (
    <>
      <div className="flex items-center gap-(--s-1) lg:gap-3">
        <SectionGlyph label={title} />
        <span aria-hidden className="section-no section-no-mono" />
        {count && (
          <>
            <span aria-hidden className="section-leader min-w-6 flex-1" />
            <span className="section-count shrink-0 font-mono text-meta tabular-nums text-subtle">{count}</span>
          </>
        )}
      </div>
      {/* An 8px gap: at 1024px with a classic scrollbar the label cell has
          about 279px inside, and "Projects" (Doto, 4.8em at 47.7px) plus the
          40px arrow needs 277px with it (285px with a 16px gap). */}
      <div className="flex items-end justify-between gap-(--s-1)">
        <h2 className="font-dot text-title tracking-normal text-foreground">{title}</h2>
        {href && <Arrow />}
      </div>
    </>
  );
  return (
    <section id={id} className="home-section scroll-mt-6">
      {href ? (
        <Link href={href} aria-label={linkLabel} className="section-head home-section-label home-section-link">
          {head}
        </Link>
      ) : (
        <div className="section-head home-section-label">{head}</div>
      )}
      <div className="home-section-body @container">
        <div className="max-w-(--measure)">{children}</div>
      </div>
    </section>
  );
}
