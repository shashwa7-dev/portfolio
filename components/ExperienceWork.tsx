import Link from "next/link";
import Image from "next/image";
import { organizations } from "@/lib/workData";
import { formatPeriod } from "@/lib/tenure";
import Section from "@/components/layout/Section";
import MarginNote from "@/components/common/MarginNote";

/**
 * Work, as one row per company: logo, name, role, a one-line summary, dates.
 * The row opens the org's own page, which holds the detail the homepage used
 * to carry (employment and work-mode tags, highlights, links, featured
 * projects). Same hover as Writing and Projects: an underline under the name.
 */
export default function ExperienceWork() {
  return (
    <Section id="experience" label="Work">
      <ul className="space-y-1">
        {organizations.map((org) => {
          return (
            <li key={org.id} className="relative">
              <Link
                href={`/work/${org.slug}`}
                className="group -mx-3 flex items-start gap-3 px-3 py-3"
              >
                <span className="relative mt-px h-7 w-7 shrink-0 overflow-hidden rounded-md ring-1 ring-border">
                  <Image src={org.logo} alt="" fill sizes="28px" className="object-cover" />
                </span>
                <span className="min-w-0 flex-1">
                  {/* Dates on the name line rather than in a column of their
                      own: as a column they took ~110px from every line below,
                      which on a phone squeezed the summary to a few words a line. */}
                  <span className="flex items-baseline justify-between gap-3">
                    <span className="text-base font-medium text-foreground">
                      <span className="bg-[linear-gradient(currentColor,currentColor)] bg-size-[0%_1px] bg-bottom-left bg-no-repeat pb-0.5 transition-[background-size] duration-med ease-out group-hover:bg-size-[100%_1px] group-focus-visible:bg-size-[100%_1px]">
                        {org.name}
                      </span>
                    </span>
                    <span className="shrink-0 font-label text-xs tabular-nums text-subtle">{formatPeriod(org.period)}</span>
                  </span>
                  <span className="mt-1 block text-sm text-muted-foreground">{org.role}</span>
                  {org.summary && <span className="mt-1 block text-sm text-muted-foreground">{org.summary}</span>}
                </span>
              </Link>
              <MarginNote id={org.slug} />
            </li>
          );
        })}
      </ul>
    </Section>
  );
}
