import { books, type Book } from "@/lib/books";
import { notFound } from "next/navigation";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { Check } from "@phosphor-icons/react/ssr";
import { MetaLine, MetaLink } from "@/components/common/MetaLine";
import { baseUrl } from "@/app/sitemap";
import { ogUrl, breadcrumbLd } from "@/lib/seo";
import Container from "@/components/layout/Container";

type Props = {
  params: Promise<{ slug: string }>;
};

/**
 * One reading of "how far through this am I", shared by the card and the page.
 *
 * They derived it separately before: the card from `isDone`, the page from the
 * chapters. Both are true of `lib/books.ts` as it stands, which is exactly why
 * the drift would have gone unnoticed. Set `isDone` before flipping the last
 * chapter and the shared card says FINISHED while the page it links to still
 * renders 5/18.
 *
 * Chapters win over the flag because they are what the page displays, so a
 * disagreement would be visible on arrival. The flag is the fallback for a book
 * logged without a chapter list, where there is nothing to count.
 */
function readProgress(book: Book) {
  const total = book.chapters.length;
  const read = book.chapters.filter((c) => c.completed).length;
  return { total, read, finished: total > 0 ? read === total : book.isDone };
}

export async function generateMetadata(props: Props) {
  const params = await props.params;
  const book = books.find((b) => b.slug === params.slug);
  if (!book) return undefined;

  const { name: title, description } = book;

  /**
   * Always the generated card, never the book's `cover`.
   *
   * A cover is a 2:3 portrait scan sized for the shelf grid. Blown up to
   * 1200x630 in a timeline it arrives letterboxed and soft, with nothing on it
   * to say whose shelf it came from or why the link is worth opening, so
   * sharing a book that happened to carry a cover looked nothing like sharing
   * one that did not. This is the fault the blog had before its cards were
   * fixed, and it takes the same fix.
   *
   * The card gets the book's own blurb as its brief, plus the two facts a
   * reader weighs here: who wrote it, and how far through it I am. `cover`
   * keeps its real job on the shelf and on the page itself.
   */
  const { total, read, finished } = readProgress(book);

  const ogImage = ogUrl({
    title,
    subtitle: description,
    type: "books",
    /**
     * `label` is passed explicitly rather than left to `type`. The OG route maps
     * `books` to the fixed word "Reading", so a finished book was going out with
     * READING in the header pill and "Finished" in the footer line at once.
     * Overriding the label here fixes it without giving the shared LABELS map a
     * second books entry.
     */
    label: finished ? "Read" : "Reading",
    meta: `${book.author} · ${finished ? "Finished" : `${read}/${total} chapters`}`,
  });

  return {
    title: book.name,
    description: book.description,
    alternates: { canonical: `${baseUrl}books/${book.slug}` },
    openGraph: {
      title,
      description,
      type: "website",
      url: `${baseUrl}books/${book.slug}`,
      siteName: "S7.dev",
      images: [{ url: ogImage }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
  };
}

export default async function BookPage(props: Props) {
  const params = await props.params;
  const book = books.find((b) => b.slug === params.slug);
  if (!book) notFound();

  const { read, total, finished } = readProgress(book);

  return (
    <main className="pt-8 md:pt-12 min-h-screen pb-8 md:pb-12">
      <script
        type="application/ld+json"
        suppressHydrationWarning
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            breadcrumbLd([
              { name: "Home", path: "" },
              { name: "Books", path: "books" },
              { name: book.name, path: `books/${book.slug}` },
            ])
          ),
        }}
      />
      <Container width="reading" className="space-y-10">
        <header className="flex flex-col gap-6 md:flex-row md:items-start">
          <div className="relative aspect-2/3 w-28 shrink-0 overflow-hidden rounded-lg bg-elevated outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10">
            <Image src={book.cover} alt={book.name} fill className="object-cover" priority sizes="112px" />
          </div>

          <div className="min-w-0 flex-1 space-y-3">
            <h1 className="text-3xl font-medium tracking-tight text-foreground">{book.name}</h1>
            {book.description && (
              <p className="text-base leading-relaxed text-muted-foreground">{book.description}</p>
            )}
            <MetaLine
              items={[
                book.author,
                total > 0 && (
                  <span key="progress" className="tabular-nums">
                    {read} of {total} chapters
                  </span>
                ),
                finished ? "Completed" : "Reading",
                <MetaLink key="buy" href={book.link} label="Buy" />,
              ]}
            />
          </div>
        </header>

        {total > 0 && (
          <section className="space-y-3">
            <h2 className="text-xl font-medium tracking-tight">Chapters</h2>
            <ol>
              {book.chapters.map((chapter, index) => (
                <li key={chapter.id} className="flex items-baseline gap-3.5 py-1.5 text-base">
                  <span className="w-5 shrink-0 font-label text-2xs tabular-nums text-subtle">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className={cn("min-w-0 flex-1", chapter.completed ? "text-muted-foreground" : "text-foreground")}>
                    {chapter.title}
                  </span>
                  {chapter.completed && (
                    <Check aria-label="Read" weight="bold" className="h-3.5 w-3.5 shrink-0 self-center text-subtle" />
                  )}
                </li>
              ))}
            </ol>
          </section>
        )}
      </Container>
    </main>
  );
}
