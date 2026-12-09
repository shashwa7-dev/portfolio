import { notFound } from "next/navigation";
import { getOrganization, getProjectFromOrg } from "@/lib/workData";
import CaseStudy from "@/components/project/CaseStudy";

const LINKS = [
  ["web", "Live"],
  ["github", "GitHub"],
  ["twitter", "Twitter"],
  ["opensea", "OpenSea"],
  ["other", "More"],
] as const;

/**
 * A project shipped at an organisation, laid out by `CaseStudy`, the same
 * component as a side project's page (`app/project/[slug]/page.tsx`).
 * Metadata and the breadcrumb JSON-LD are in `layout.tsx`.
 */
export default async function WorkProjectPage(props: { params: Promise<{ org: string; project: string }> }) {
  const params = await props.params;
  const org = getOrganization(params.org);
  const project = getProjectFromOrg(params.org, params.project);
  if (!org || !project) return notFound();

  const stack = [...(project.stack.fe || []), ...(project.stack.be || [])];
  const links = LINKS.flatMap(([key, label]) => (project.links?.[key] ? [{ label, href: project.links[key]! }] : []));

  return (
    <main className="pt-8 md:pt-12 pb-8 md:pb-12">
      <CaseStudy
        back={{ href: `/work/${org.slug}`, label: org.name }}
        title={project.title}
        lede={project.metric}
        org={{ name: org.name, href: `/work/${org.slug}`, logo: org.logo }}
        date={project.date}
        isActive={project.isActive}
        links={links}
        media={{ thumbnail: project.thumbnail, preview: project.preview }}
        sections={[
          { heading: "Overview", body: project.description },
          { heading: "Highlights", body: project.highlights ?? [] },
        ]}
        stack={stack}
      />
    </main>
  );
}
