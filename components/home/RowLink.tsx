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
 * optional media, the title (an underline draws in on hover or focus) and
 * its mono metadata, then an optional description. Rows sit 24px either side
 * of a soft hairline; the first is flush with the cell's top, the last with
 * its bottom and has no hairline. Render inside a `<ul>`.
 */
export default function RowLink({ href, title, meta, description, media, noteId, noteIndent = media !== undefined }: Props) {
  return (
    <li className="border-b border-line-soft py-(--s-3) first:pt-0 last:border-b-0 last:pb-0">
      {/* The note's absolute position is measured from this box, not the li,
          so it lines up with the title whatever the row's padding. */}
      <div className="relative">
        <Link href={href} className="group flex items-start gap-(--s-2)">
          {media}
          <span className="min-w-0 flex-1">
            <span className="flex items-baseline justify-between gap-(--s-2)">
              <span className="text-row font-medium text-foreground">
                <span className="bg-[linear-gradient(currentColor,currentColor)] bg-size-[0%_1px] bg-bottom-left bg-no-repeat pb-0.5 transition-[background-size] duration-med ease-out group-hover:bg-size-[100%_1px] group-focus-visible:bg-size-[100%_1px]">
                  {title}
                </span>
              </span>
              {meta && <span className="shrink-0 font-mono text-meta tabular-nums text-subtle">{meta}</span>}
            </span>
            {description && (
              <span className="mt-(--s-1) block max-w-[60ch] text-body text-muted-foreground">{description}</span>
            )}
          </span>
        </Link>
        {noteId && <MarginNote id={noteId} indent={noteIndent} />}
      </div>
    </li>
  );
}
