import HomeSection from "@/components/home/HomeSection";
import RowLink from "@/components/home/RowLink";
import { homeProjects } from "@/lib/home";
import { projectHref, sideProjects } from "@/lib/projectsData";

/** The side projects picked for the homepage, with their taglines. The full list lives on /projects. */
export default function ProjectsSection() {
  const shown = homeProjects(sideProjects);
  return (
    <HomeSection
      id="projects"
      title="Projects"
      count={`${shown.length} of ${sideProjects.length}`}
      href="/projects"
      linkLabel="All projects"
    >
      <ul>
        {shown.map((p) => (
          <RowLink key={p.id} href={projectHref(p)} title={p.title} meta={p.date} description={p.tagline} noteId={p.slug} />
        ))}
      </ul>
    </HomeSection>
  );
}
