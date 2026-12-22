import Image from "next/image";
import HomeSection from "@/components/home/HomeSection";
import RowLink from "@/components/home/RowLink";
import ProjectCard from "@/components/project/ProjectCard";
import { homeProjects } from "@/lib/home";
import { sideProjectToCard } from "@/lib/projectCards";
import { projectHref, sideProjects } from "@/lib/projectsData";

/** The side projects picked for the homepage, with a linked thumbnail and caption. The full list lives on /projects. */
export default function ProjectsSection({ layout }: { layout?: "rows" | "gallery" } = {}) {
  const shown = homeProjects(sideProjects);
  return (
    <HomeSection
      id="projects"
      title="Projects"
      count={`${shown.length} of ${sideProjects.length}`}
      href="/projects"
      linkLabel="All projects"
    >
      {layout === "gallery" ? (
        <ul className="grid grid-cols-3 gap-2 min-[521px]:gap-3.5">
          {shown.map((p) => (
            <li key={p.id}>
              <ProjectCard {...sideProjectToCard(p)} />
            </li>
          ))}
        </ul>
      ) : (
        <ul>
          {shown.map((p) => (
            <RowLink
              key={p.id}
              href={projectHref(p)}
              title={p.title}
              meta={p.date}
              description={p.tagline}
              noteId={p.slug}
              media={layout === "rows" ? (
                <Image src={p.thumbnail} width={400} height={250} sizes="96px" alt="" />
              ) : undefined}
            />
          ))}
        </ul>
      )}
    </HomeSection>
  );
}
