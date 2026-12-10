import Image from "next/image";
import HomeSection from "@/components/home/HomeSection";
import RowLink from "@/components/home/RowLink";
import { formatPeriod } from "@/lib/tenure";
import { organizations } from "@/lib/workData";

/**
 * Work, one row per org: logo, name, dates and the one-line summary from
 * `lib/workData.ts`. Each row opens the org's own page, which holds the
 * detail (role, highlights, projects, the diary).
 */
export default function WorkSection() {
  return (
    <HomeSection id="experience" title="Work" count={`${organizations.length} roles`}>
      <ul>
        {organizations.map((org) => (
          <RowLink
            key={org.id}
            href={`/work/${org.slug}`}
            title={org.name}
            meta={formatPeriod(org.period)}
            description={org.summary}
            media={
              <span className="relative size-8 shrink-0 overflow-hidden rounded-[6px] ring-1 ring-line">
                <Image src={org.logo} alt="" fill sizes="32px" className="object-cover" />
              </span>
            }
            noteId={org.slug}
          />
        ))}
      </ul>
    </HomeSection>
  );
}
