import { getOrganization, getProjectFromOrg } from "@/lib/workData";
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
  const project = getProjectFromOrg(params.org, params.project);
  if (!org || !project) return { title: "Not Found" };

  const url = `${baseUrl}work/${org.slug}/${project.slug}`;
  const description = project.description;
  const image = ogUrl({
    title: project.title,
    subtitle: description,
    type: "project",
    meta: project.metric || `Built at ${org.name}`,
  });

  return {
    title: `${project.title} · ${org.name}`,
    description,
    alternates: { canonical: url },
    openGraph: { title: project.title, description, url, images: [{ url: image }] },
    twitter: {
      card: "summary_large_image",
      title: project.title,
      description,
      images: [image],
    },
  };
}

export default function WorkProjectLayout({ children }: { children: React.ReactNode }) {
  return children;
}
