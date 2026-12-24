import Link from "next/link";
import { ArrowLeft } from "@phosphor-icons/react/ssr";
import { breadcrumbLd } from "@/lib/seo";
import { cn } from "@/lib/utils";

type Crumb = { name: string; path: string };

/** `className` replaces the reading column's width, for a page with its own edges. */
export default function Breadcrumbs({ trail, className = "mx-auto max-w-reading px-gutter" }: { trail: Crumb[]; className?: string }) {
  const items = [{ name: "Home", path: "" }, ...trail];

  return (
    <nav aria-label="Breadcrumb" className={cn("mb-entry text-sm text-muted-foreground print:hidden", className)}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd(items)).replace(/</g, "\\u003c") }}
      />
      <ol className="flex flex-wrap items-center gap-x-2">
        {items.slice(0, -1).map(({ name, path }, index) => (
          <li key={path} className="flex items-center gap-2">
            {index > 0 && <span aria-hidden className="text-border-strong">/</span>}
            <Link href={`/${path}`} className="inline-flex min-h-9 items-center gap-1.5 hover:text-foreground">
              {index === 0 && <ArrowLeft aria-hidden className="size-3.5" />}
              {name}
            </Link>
          </li>
        ))}
        <li aria-current="page" className="sr-only">{trail.at(-1)?.name}</li>
      </ol>
    </nav>
  );
}
