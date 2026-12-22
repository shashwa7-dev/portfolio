import Image from "next/image";
import HomeSection from "@/components/home/HomeSection";
import RowLink from "@/components/home/RowLink";
import ProjectCard from "@/components/project/ProjectCard";
import { featuredWork } from "@/lib/home";
import { formatPeriod } from "@/lib/tenure";
import { organizations } from "@/lib/workData";

export default function WorkSection({ layout }: { layout?: "gallery" } = {}) {
  return (
    <HomeSection id="experience" title="Work" count={`${organizations.length} roles`}>
      {layout === "gallery" && (
        <ul className="mb-10 grid grid-cols-2 gap-2 min-[521px]:gap-3.5" aria-label="Selected case studies">
          {featuredWork.map((work, i) => (
            <li key={work.href} className={i === 0 ? "col-span-2" : undefined}>
              <ProjectCard {...work} size={i === 0 ? "wide" : "half"} sizes="(max-width: 704px) 46vw, 310px" />
            </li>
          ))}
        </ul>
      )}
      <ul>
        {organizations.map((org) => (
          <RowLink
            key={org.id}
            href={`/work/${org.slug}`}
            title={org.name}
            meta={formatPeriod(org.period)}
            description={org.summary}
            media={
              <span className="relative size-6 shrink-0 overflow-hidden rounded-[4.5px] ring-1 ring-line">
                <Image src={org.logo} alt="" fill sizes="24px" className="object-cover" />
              </span>
            }
            noteId={org.slug}
          />
        ))}
      </ul>
    </HomeSection>
  );
}
