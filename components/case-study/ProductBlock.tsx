import Link from "next/link";
import { ArrowRight } from "@phosphor-icons/react/ssr";
import { MetaLine, MetaLink } from "@/components/common/MetaLine";
import ProductMark from "@/components/common/ProductMark";
import type { TCaseStudy, TProductStory, TWorkItem } from "@/lib/caseStudies/types";
import DemoVideo from "./DemoVideo";
import StudyDrawing from "./StudyDrawing";

/**
 * One product on an org's page: what it is, a demo, its case studies, then
 * what Shashwat did. Type is the shared work styles ("Work pages" in
 * globals.css): no boxes and no rules, only space.
 */
export default function ProductBlock({
  product,
  studies,
}: {
  product: TProductStory;
  studies: TCaseStudy[];
}) {
  const { demo } = product;
  return (
    <article className="space-y-12">
      <div className="space-y-7">
        <header className="space-y-2.5">
          <div className="flex items-center gap-3">
            <ProductMark src={product.logo} size={28} />
            <h2 className="type-section">{product.name}</h2>
          </div>
          <p className="max-w-[60ch] text-reading text-pretty text-muted-foreground">{product.blurb}</p>
          <MetaLine
            items={[product.date, product.link && <MetaLink key="live" href={product.link} label="Live" />]}
          />
        </header>

        {demo && (
          <div className={demo.length > 1 ? "grid gap-4 sm:grid-cols-2" : undefined}>
            {demo.map((clip) => (
              <DemoVideo key={clip.label} clip={clip} />
            ))}
          </div>
        )}
      </div>

      <section className="space-y-4">
        <h3 className="type-small text-subtle">{studies.length > 1 ? "Case studies" : "Case study"}</h3>
        <ul className="space-y-6">
          {studies.map((study) => (
            <StudyRow key={study.slug} study={study} />
          ))}
        </ul>
      </section>

      {product.did.map((group) => (
        <section key={group.heading} className="space-y-3.5">
          <h3 className="type-small text-subtle">{group.heading}</h3>
          <ul className="space-y-5">
            {group.items.map((item) => (
              <WorkItem key={item.term} item={item} />
            ))}
          </ul>
        </section>
      ))}
    </article>
  );
}

/** The whole row is the link, but its name is only the title. */
function StudyRow({ study }: { study: TCaseStudy }) {
  return (
    <li className="group relative grid grid-cols-[104px_minmax(0,1fr)] items-start gap-3.5 sm:grid-cols-[148px_minmax(0,1fr)] sm:items-center sm:gap-5">
      <StudyDrawing slug={study.slug} />
      <div className="space-y-1">
        <h4 className="type-item text-pretty text-foreground">
          <Link
            href={`/work/${study.org}/${study.slug}`}
            className="underline decoration-transparent underline-offset-4 transition-colors duration-fast ease-out after:absolute after:inset-0 after:rounded-lg group-hover:decoration-border-strong focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-signal"
          >
            {study.title}
          </Link>
        </h4>
        <p className="text-reading text-pretty text-muted-foreground">{study.line}</p>
      </div>
    </li>
  );
}

function WorkItem({ item }: { item: TWorkItem }) {
  return (
    <li className="space-y-0.5">
      <h4 className="type-item">{item.term}</h4>
      <p className="max-w-[64ch] text-reading text-pretty text-muted-foreground">
        {item.text}
        {item.link && (
          <>
            {" "}
            <Link
              href={item.link.href}
              aria-label={`${item.link.label}: ${item.term}`}
              className="group inline-flex items-center gap-1 whitespace-nowrap text-foreground"
            >
              <span className="underline decoration-border-strong underline-offset-4 transition-colors duration-fast ease-out group-hover:decoration-foreground">
                {item.link.label}
              </span>
              <ArrowRight size={12} aria-hidden className="shrink-0" />
            </Link>
          </>
        )}
      </p>
    </li>
  );
}
