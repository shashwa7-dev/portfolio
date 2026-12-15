import Breadcrumbs from "@/components/layout/Breadcrumbs";
import { sideProjects } from "@/lib/projectsData";
import { baseUrl } from "@/app/sitemap";
import Container from "@/components/layout/Container";
import Label from "@/components/layout/Label";
import ProjectsIndex from "@/components/ProjectsIndex";
import { ogUrl } from "@/lib/seo";

const PROJECTS_OG = ogUrl({
  title: "Projects",
  subtitle: "Apps, tools and visual experiments",
  label: "Projects",
});

export const metadata = {
  title: "Projects",
  description: "Personal projects and experiments I've built.",
  alternates: { canonical: `${baseUrl}projects` },
  openGraph: {
    title: "Projects",
    description: "Personal projects and experiments I've built.",
    images: [{ url: PROJECTS_OG }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Projects",
    description: "Personal projects and experiments I've built.",
    images: [PROJECTS_OG],
  },
};

export default function ProjectsPage() {
  return (
    <main className="py-page">
      <Breadcrumbs trail={[{ name: "Projects", path: "projects" }]} />
      <Container width="reading" className="space-y-heading">
        <div className="space-y-caption">
          <Label>Projects</Label>
          <h1 className="text-lg font-semibold">
            Everything I&apos;ve shipped
          </h1>
        </div>
        <ProjectsIndex projects={sideProjects} />
      </Container>
    </main>
  );
}
