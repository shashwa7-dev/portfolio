import Link from "next/link";
import { ArrowLeft, ArrowRight } from "@phosphor-icons/react/ssr";
import { MetaLine } from "@/components/common/MetaLine";
import Container from "@/components/layout/Container";
import type { TCaseStudy } from "@/lib/caseStudies/types";
import StudyBody from "./StudyBody";

/**
 * One case study at `/work/<org>/<slug>`: title, meta line, the summary as
 * the lede, the story, then the next one. The header matches a project page's
 * (`components/project/CaseStudy.tsx`).
 */
export default function StudyPage({
  study,
  orgName,
  productName,
  next,
}: {
  study: TCaseStudy;
  orgName: string;
  productName: string;
  next: TCaseStudy;
}) {
  return (
    <Container width="reading" className="space-y-12">
      <header className="space-y-after-heading">
        <h1 className="work-title text-balance">{study.title}</h1>
        <MetaLine
          items={[
            productName,
            study.date,
            study.kind,
            ...study.notes,
            <Link
              key="back"
              href={`/work/${study.org}`}
              className="group inline-flex items-center gap-1 text-foreground"
            >
              <ArrowLeft size={12} aria-hidden className="shrink-0" />
              <span className="underline decoration-border-strong underline-offset-4 transition-colors duration-fast ease-out group-hover:decoration-foreground">
                Back to {orgName}
              </span>
            </Link>,
          ]}
        />
        <p className="text-reading text-muted-foreground">{study.summary}</p>
      </header>

      <StudyBody body={study.body} />

      <footer className="border-t border-border pt-6">
        <Link href={`/work/${next.org}/${next.slug}`} className="group inline-flex flex-col gap-1">
          <span className="text-xs text-muted-foreground">Next case study</span>
          <span className="inline-flex items-center gap-1.5 text-reading text-foreground">
            <span className="underline decoration-border-strong underline-offset-4 transition-colors duration-fast ease-out group-hover:decoration-foreground">
              {next.title}
            </span>
            <ArrowRight size={14} aria-hidden className="shrink-0" />
          </span>
        </Link>
      </footer>
    </Container>
  );
}
