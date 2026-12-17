import { getOrganization, getProjectFromOrg } from "@/lib/workData";
import { getCaseStudy } from "@/lib/caseStudies";
import { ogUrl } from "@/lib/seo";
import { baseUrl } from "@/app/sitemap";

/**
 * Carries this route's server-only metadata: the page title and OG card.
 *
 * It predates the page becoming a server component: the page used to be a
 * client one, which cannot export `generateMetadata`. The page could carry
 * this itself now; it stays here so the page file is only the layout of the
 * content, and so every shared case study keeps its own OG card.
 */
export async function generateMetadata(
  props: {
    params: Promise<{ org: string; project: string }>;
  }
) {
  const params = await props.params;
  const org = getOrganization(params.org);
  const study = getCaseStudy(params.org, params.project);
  if (org && study) {
    return pageMetadata({
      title: study.title,
      orgName: org.name,
      description: study.summary,
      url: `${baseUrl}work/${org.slug}/${study.slug}`,
      meta: `${study.kind} · ${org.name}`,
    });
  }

  const project = getProjectFromOrg(params.org, params.project);
  if (!org || !project) return { title: "Not Found" };

  return pageMetadata({
    title: project.title,
    orgName: org.name,
    description: project.description,
    url: `${baseUrl}work/${org.slug}/${project.slug}`,
    meta: project.metric || `Built at ${org.name}`,
  });
}

function pageMetadata({
  title,
  orgName,
  description,
  url,
  meta,
}: {
  title: string;
  orgName: string;
  description: string;
  url: string;
  meta: string;
}) {
  const image = ogUrl({ title, subtitle: description, type: "project", meta });
  return {
    title: `${title} · ${orgName}`,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, images: [{ url: image }] },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

export default function WorkProjectLayout({ children }: { children: React.ReactNode }) {
  return children;
}
