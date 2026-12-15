import Link from "next/link";
import MarginNote from "@/components/common/MarginNote";

type Props = {
  href: string;
  title: string;
  /** Mono metadata on the title line: dates. */
  meta?: string;
  /** One line of sans under the title. */
  description?: string;
  /** Leading media, such as a 32px logo. */
  media?: React.ReactNode;
  /** A `lib/marginNotes.ts` key: renders the handwritten aside for this row. */
  noteId?: string;
  /** Lines the inline note up under the title; defaults to "has media". */
  noteIndent?: boolean;
};

/**
 * One row of a homepage section (Work, Writing, Projects): a link with
 * optional media, the title (underlined on hover or focus, `.home-link` in
 * globals.css) and its mono metadata, then an optional description. From
 * 1024px rows sit 32px either side of a soft hairline, the metadata at the
 * title line's end; the first is flush with the cell's top, the last with its
 * bottom and has no hairline. Below 1024px rows are spaced, not ruled
 * (--s-4 between them), and the metadata sits under the title. Render inside
 * a `<ul>`.
 */
export default function RowLink({ href, title, meta, description, media, noteId, noteIndent = media !== undefined }: Props) {
  return (
    <li className="home-section-entry max-lg:pb-(--s-4) max-lg:last:pb-0 lg:border-b lg:border-line-soft lg:py-(--s-4) lg:first:pt-0 lg:last:border-b-0 lg:last:pb-0">
      {/* The note's absolute position is measured from this box, not the li,
          so it lines up with the title whatever the row's padding. */}
      <div className="relative">
        <Link href={href} className="home-link flex items-start gap-(--s-2)">
          {media}
          <span className="min-w-0 flex-1">
            <span className="home-entry-heading flex flex-col gap-(--phone-tight) lg:flex-row lg:items-baseline lg:justify-between lg:gap-(--s-2)">
              <span className="home-link-label text-row font-medium tracking-tight text-pretty text-foreground">{title}</span>
              {meta && <span className="shrink-0 font-mono text-meta tabular-nums text-subtle">{meta}</span>}
            </span>
            {description && (
              <span className="mt-(--s-1) block max-w-[60ch] text-body leading-relaxed text-pretty text-muted-foreground">{description}</span>
            )}
          </span>
        </Link>
        {noteId && <MarginNote id={noteId} indent={noteIndent} />}
      </div>
    </li>
  );
}
