import Breadcrumbs from "@/components/layout/Breadcrumbs";
import { notFound } from "next/navigation";
import { getOrganization, getProjectFromOrg, organizations } from "@/lib/workData";
import { caseStudies, getCaseStudy, getOrgStory, nextCaseStudy } from "@/lib/caseStudies";
import StudyPage from "@/components/case-study/StudyPage";
import { coinbaseSections } from "@/components/project/CoinbaseStudy";
import CaseStudy from "@/components/project/CaseStudy";

const LINKS = [
  ["web", "Live"],
  ["github", "GitHub"],
  ["twitter", "Twitter"],
  ["opensea", "OpenSea"],
  ["other", "More"],
] as const;

/**
 * Only the pages below exist. Anything else is a 404 before it renders, which
 * `notFound()` cannot promise: the root `loading.tsx` may have streamed a 200
 * by then.
 */
export const dynamicParams = false;

export function generateStaticParams() {
  return [
    ...organizations.flatMap((org) => org.projects.map((p) => ({ org: org.slug, project: p.slug }))),
    ...caseStudies.map((study) => ({ org: study.org, project: study.slug })),
  ];
}

/**
 * Two kinds of page share this route. A case study (`lib/caseStudies`) is laid
 * out by `StudyPage`. A project shipped at an organisation is laid out by
 * `CaseStudy`, the same component as a side project's page
 * (`app/project/[slug]/page.tsx`). Metadata is in `layout.tsx`.
 */
export default async function WorkProjectPage(props: { params: Promise<{ org: string; project: string }> }) {
  const params = await props.params;
  const org = getOrganization(params.org);
  const study = getCaseStudy(params.org, params.project);
  if (org && study) {
    const product = getOrgStory(org.slug)?.products.find((p) => p.id === study.productId);
    return (
      <main className="py-page">
        <Breadcrumbs
          trail={[
            { name: "Work", path: "#experience" },
            { name: org.name, path: `work/${org.slug}` },
            { name: study.title, path: `work/${org.slug}/${study.slug}` },
          ]}
        />
        <StudyPage
          study={study}
          orgName={org.name}
          productName={product?.name ?? org.name}
          next={nextCaseStudy(study)}
        />
      </main>
    );
  }

  const project = getProjectFromOrg(params.org, params.project);
  if (!org || !project) return notFound();

  const isCoinbase = project.slug === "coinbase-polygon-nft";
  const stack = [...(project.stack.fe || []), ...(project.stack.be || [])];
  const links = LINKS.flatMap(([key, label]) => {
    const href = project.links?.[key];
    return href ? [{ label: isCoinbase && key === "web" ? "Launch post" : label, href }] : [];
  });

  return (
    <main className="py-page">
      <Breadcrumbs
        trail={[
          { name: "Work", path: "#experience" },
          { name: org.name, path: `work/${org.slug}` },
          { name: project.title, path: `work/${org.slug}/${project.slug}` },
        ]}
      />
      <CaseStudy
        title={project.title}
        lede={isCoinbase ? "I helped design the minting experience and built the frontend for Coinbase Wallet’s free NFT drop." : project.metric}
        org={{ name: org.name, href: `/work/${org.slug}`, logo: org.logo }}
        date={project.date}
        isActive={project.isActive}
        links={links}
        media={{
          thumbnail: isCoinbase ? "/projects/coinbase-polygon/desktop-mobile.webp" : project.thumbnail,
          preview: project.preview,
        }}
        sections={isCoinbase ? coinbaseSections : [
          { heading: "Overview", body: project.description },
          { heading: "Highlights", body: project.highlights ?? [] },
        ]}
        stack={stack}
      />
    </main>
  );
}
