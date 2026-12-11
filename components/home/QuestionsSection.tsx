import HomeSection from "@/components/home/HomeSection";
import { faqs } from "@/lib/faqs";
import { faqLd } from "@/lib/seo";

/**
 * The questions (`lib/faqs.ts`) as native disclosures: one `name` makes them
 * an exclusive group, so opening one closes the rest, and the first starts
 * open. No JavaScript. The "+" turns 45deg into a cross when its answer is
 * open (transform only; the global reduce rule makes it a step). From 1024px
 * the rows sit 24px either side of a soft hairline, as RowLink's do; below
 * 1024px they are spaced, not ruled (--s-3 between them). Emits the FAQPage
 * JSON-LD from the same list.
 */
export default function QuestionsSection() {
  return (
    <HomeSection id="faq" title="Questions" count={`${faqs.length}`}>
      <script
        type="application/ld+json"
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd(faqs)) }}
      />
      {faqs.map((f, i) => (
        <details key={f.q} name="faq" open={i === 0} className="group lg:border-b lg:border-line-soft lg:last:border-b-0">
          <summary className="flex cursor-pointer list-none items-baseline justify-between gap-(--s-3) py-(--s-3) text-row max-lg:pt-0 font-medium text-foreground group-first-of-type:pt-0 group-last:pb-0 group-last:group-open:pb-(--s-3) focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-foreground [&::-webkit-details-marker]:hidden">
            {f.q}
            <span aria-hidden className="font-light text-subtle transition-transform duration-fast ease-out group-open:rotate-45">
              +
            </span>
          </summary>
          <p className="-mt-(--s-1) mb-(--s-3) max-w-[64ch] text-body leading-relaxed text-pretty text-muted-foreground group-last:mb-0">
            {f.a}
          </p>
        </details>
      ))}
    </HomeSection>
  );
}
