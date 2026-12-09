import Image from "next/image";
import StackIcon from "@/components/common/StackIcon";
import ProductMark from "@/components/common/ProductMark";
import Label from "@/components/layout/Label";
import { MetaLine, MetaLink } from "@/components/common/MetaLine";
import type { TDiaryEntry, TDiaryMedia } from "@/lib/diaryData";

/**
 * Renders a single diary entry as flow content (no card chrome), inside the
 * org page's list, which spaces the entries.
 *
 * 1. Masthead: the product mark (optional), the title as the entry's h2, the
 *    summary, then one meta line (date, Live link) with the stack as icons.
 * 2. Body: context as a lede, then the contributions as a definition list.
 *    Contributions are written "Feature: what it does", and the part before
 *    the colon is pulled out as the term so a reader can scan feature names
 *    down the left edge. A line with no such prefix renders full width.
 * 3. Impact: the label, the result as a short headline, then its detail.
 */
export default function DiaryEntry({ entry }: { entry: TDiaryEntry }) {
  return (
    <article className="space-y-5">
      <header className="space-y-2">
        <div className="flex items-center gap-3">
          {entry.logo && <ProductMark src={entry.logo} size={32} />}
          <h2 className="text-2xl font-medium tracking-tight text-foreground">{entry.title}</h2>
        </div>
        <p className="text-base leading-relaxed text-muted-foreground">{entry.summary}</p>
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <MetaLine
            items={[entry.date, entry.link && <MetaLink key="live" href={entry.link} label="Live" />]}
          />
          {entry.stack && entry.stack.length > 0 && (
            <div className="flex items-center gap-2 text-subtle">
              {entry.stack.map((name) => (
                <StackIcon key={name} name={name} size={16} showLabel={false} showTooltip />
              ))}
            </div>
          )}
        </div>
      </header>

      {entry.context && (
        <p className="text-base leading-relaxed text-muted-foreground">{entry.context}</p>
      )}

      <dl className="space-y-3">
        {entry.contributions.map((c, i) => {
          const [term, body] = splitTerm(c);
          return (
            <div key={i} className="grid gap-1 sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-4">
              {term ? (
                <dt className="text-sm font-semibold text-foreground">{term}</dt>
              ) : (
                <dt className="sr-only">Detail</dt>
              )}
              <dd className={`text-sm leading-relaxed text-muted-foreground ${term ? "" : "sm:col-span-2"}`}>
                {body}
              </dd>
            </div>
          );
        })}
      </dl>

      {entry.impact && (
        <div className="space-y-1 pt-2">
          <Label>Impact</Label>
          <p className="text-balance text-lg font-medium text-foreground">{entry.impact}</p>
          {entry.impactDetail && (
            <p className="text-sm leading-relaxed text-muted-foreground">{entry.impactDetail}</p>
          )}
        </div>
      )}

      <DiaryMediaGrid media={entry.media} />
    </article>
  );
}

/**
 * "Feature: what it does" becomes [feature, what it does]. The 40-character
 * cap keeps a sentence that merely contains a colon from being split: a
 * feature name is a few words, never a clause.
 */
function splitTerm(line: string): [string | null, string] {
  const i = line.indexOf(": ");
  return i > 0 && i < 40 ? [line.slice(0, i), line.slice(i + 2)] : [null, line];
}

/**
 * Snapshots and recordings for an entry. A slot without `src` is a capture
 * that is planned but not made yet: it shows as a labelled placeholder in
 * development so the gap is visible, and is dropped in production.
 */
function DiaryMediaGrid({ media }: { media?: TDiaryMedia[] }) {
  const showPlaceholders = process.env.NODE_ENV !== "production";
  const slots = (media ?? []).filter((m) => m.src || showPlaceholders);
  if (slots.length === 0) return null;

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      {slots.map((m, i) => (
        <figure key={i} className={slots.length % 2 === 1 && i === 0 ? "space-y-1.5 sm:col-span-2" : "space-y-1.5"}>
          <div className="relative aspect-16/10 overflow-hidden rounded-lg bg-muted ring-1 ring-border">
            {!m.src ? (
              <div className="flex h-full items-center justify-center border border-dashed border-border-strong p-4 text-center font-label text-2xs uppercase tracking-label text-subtle">
                {m.kind} slot
              </div>
            ) : m.kind === "video" ? (
              <video
                src={m.src}
                poster={m.poster}
                autoPlay
                muted
                loop
                playsInline
                aria-label={m.alt}
                className="h-full w-full object-cover"
              />
            ) : (
              <Image src={m.src} alt={m.alt} fill sizes="(min-width: 640px) 380px, 100vw" className="object-cover" />
            )}
          </div>
          <figcaption className="text-xs leading-relaxed text-subtle">{m.alt}</figcaption>
        </figure>
      ))}
    </div>
  );
}
