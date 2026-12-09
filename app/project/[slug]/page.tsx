import { notFound, redirect } from "next/navigation";
import { getSideProject, getProjectPageProjects } from "@/lib/projectsData";
import { baseUrl } from "@/app/sitemap";
import CaseStudy from "@/components/project/CaseStudy";
import { softwareAppLd, ogUrl, breadcrumbLd } from "@/lib/seo";

export function generateStaticParams() {
  return getProjectPageProjects().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata(props: { params: Promise<{ slug: string }> }) {
  const params = await props.params;
  const project = getSideProject(params.slug);
  if (!project) return {};
  const title = project.title;
  const description = project.tagline;
  const stack = [...(project.stack.fe || []), ...(project.stack.be || [])];
  // The stack belongs in the footer, not the pill. The pill is a one-word
  // category set in tracked caps, so a three-item stack list overflowed it and
  // truncated mid-word; the footer line is the wider of the two and is exactly
  // where the card puts secondary context everywhere else.
  const og = ogUrl({
    title,
    subtitle: description,
    type: "project",
    // Explicit, because `type: "project"` defaults the pill to "Case Study",
    // which is what the employer work under /work/[org]/[project] is labelled.
    // These are the side projects, and a shared card should say which it is.
    label: "Project",
    meta: stack.slice(0, 3).join(" · "),
  });
  return {
    title,
    description,
    alternates: { canonical: `${baseUrl}project/${project.slug}` },
    openGraph: { title, description, type: "article", url: `${baseUrl}project/${project.slug}`, images: [{ url: og }] },
    twitter: { card: "summary_large_image", title, description, images: [og] },
  };
}

export default async function ProjectPage(props: { params: Promise<{ slug: string }> }) {
  const params = await props.params;
  const project = getSideProject(params.slug);
  if (!project) return notFound();
  // Projects with their own page (like /swoopy) never render here; next.config
  // redirects them first, and this covers anything that slips past.
  if (project.route) redirect(project.route);

  const cs = project.caseStudy || {};
  const stack = [...(project.stack.fe || []), ...(project.stack.be || [])];
  const sections = [
    { heading: "Overview", body: cs.overview ?? [] },
    { heading: "The problem", body: cs.problem ?? [] },
    { heading: "Constraints", body: cs.constraints ?? [] },
    { heading: "Architecture", body: cs.architecture ?? [] },
    { heading: "Tradeoffs", body: cs.tradeoffs ?? [] },
    { heading: "Performance", body: cs.performance ?? [] },
    { heading: "Lessons", body: cs.lessons ?? [] },
  ];
  const l = project.links;
  const links = [
    l?.web && { label: "Live", href: l.web },
    l?.github && { label: "GitHub", href: l.github },
    l?.download && { label: "Download", href: l.download },
    l?.producthunt && { label: "Product Hunt", href: l.producthunt },
  ].filter((x): x is { label: string; href: string } => !!x);

  return (
    <main className="pt-8 md:pt-12 pb-8 md:pb-12">
      <script
        type="application/ld+json"
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareAppLd(project)) }}
      />
      <script
        type="application/ld+json"
        suppressHydrationWarning
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            breadcrumbLd([
              { name: "Home", path: "" },
              { name: "Projects", path: "projects" },
              { name: project.title, path: `project/${project.slug}` },
            ])
          ),
        }}
      />
      <CaseStudy
        back={{ href: "/projects", label: "Projects" }}
        title={project.title}
        lede={project.tagline}
        role={cs.role}
        date={cs.year}
        links={links}
        media={{ thumbnail: project.thumbnail, preview: project.preview }}
        sections={sections}
        results={cs.results}
        longDescription={project.longDescription}
        stack={stack}
      />
    </main>
  );
}
