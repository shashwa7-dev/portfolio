import Image from "next/image";
import { ArrowUpRight, CaretDown } from "@phosphor-icons/react/ssr";

/** The shared left column: a 44px picture, then the text, so every list on the shelf starts at one edge. */
export const SHELF_ROW = "flex min-h-15 items-center gap-4 py-2";

/** A row's name over one short line. */
export function ShelfText({ name, sub }: { name: string; sub: string }) {
  return (
    <span className="min-w-0 flex-1">
      <span className="type-item block truncate text-foreground decoration-border-strong underline-offset-4 group-hover/row:underline">{name}</span>
      <span className="block truncate text-sm text-muted-foreground">{sub}</span>
    </span>
  );
}

/**
 * One thing on the shelf: a picture, its name, one short line and one fact on
 * the right. The note opens under it. Native disclosures sharing one `name`,
 * as on the homepage's questions, so opening one closes the last and none of
 * it needs JavaScript.
 */
export default function ShelfRow({
  picture,
  name,
  sub,
  fact,
  children,
}: {
  picture: React.ReactNode;
  name: string;
  sub: string;
  fact?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <details name="shelf" className="group/note">
      <summary
        className={`group/row ${SHELF_ROW} cursor-pointer list-none rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground [&::-webkit-details-marker]:hidden`}
      >
        <span className="grid size-11 shrink-0 place-items-center">{picture}</span>
        <ShelfText name={name} sub={sub} />
        {fact && <span className="shrink-0 text-sm text-muted-foreground">{fact}</span>}
        <CaretDown aria-hidden className="size-3.5 shrink-0 text-subtle transition-transform duration-fast ease-out group-open/note:rotate-180" />
      </summary>
      <div className="pb-4 pl-15 pr-8 text-muted-foreground">{children}</div>
    </details>
  );
}

/** A product photo on white, multiplied into a tile: the page's own colour, or paper on the dark page. The tile isolates it, because the page behind is out of the blend's reach. */
export function ProductShot({ src }: { src: string }) {
  return (
    <span className="isolate grid size-11 place-items-center overflow-hidden rounded-lg bg-background dark:bg-foreground dark:p-1">
      <Image src={src} alt="" width={88} height={88} sizes="44px" className="size-full object-contain mix-blend-multiply" />
    </span>
  );
}

/** A shelf section: its name, an optional link at the right edge, then its rows. */
export function ShelfSection({ title, link, children }: { title: string; link?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <section className="mt-article">
      <div className="mb-after-heading flex items-baseline justify-between gap-3">
        <h2 className="type-section">{title}</h2>
        {link}
      </div>
      {children}
    </section>
  );
}

export function ShelfLink({ href, children }: { href: string; children: React.ReactNode }) {
  const away = href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {};
  return (
    <a href={href} {...away} className="home-link inline-flex items-center gap-1 text-sm text-foreground">
      <span className="home-link-label">{children}</span>
      <ArrowUpRight aria-hidden className="size-3.5 text-subtle" />
    </a>
  );
}
