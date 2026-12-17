import Breadcrumbs from "@/components/layout/Breadcrumbs";
import { notFound } from "next/navigation";
import Image from "next/image";
import { organizations, getOrganization } from "@/lib/workData";
import { getDiary } from "@/lib/diaryData";
import { getOrgStory, studiesFor } from "@/lib/caseStudies";
import { baseUrl } from "@/app/sitemap";
import Container from "@/components/layout/Container";
import ProjectCard from "@/components/project/ProjectCard";
import { workProjectToCard } from "@/lib/projectCards";
import DiaryEntry from "@/components/common/DiaryEntry";
import ProductBlock from "@/components/case-study/ProductBlock";
import { MetaLine, MetaLink } from "@/components/common/MetaLine";
import { engagementLabel, orgLinks } from "@/lib/orgIntro";
import { formatPeriod, formatTenure } from "@/lib/tenure";
import { ogUrl } from "@/lib/seo";

export async function generateStaticParams() {
  return organizations.map((org) => ({ org: org.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ org: string }> }) {
  const { org: orgSlug } = await params;
  const org = getOrganization(orgSlug);
  if (!org) return { title: "Not Found" };
  const description = getOrgStory(orgSlug)
    ? `Products and case studies from ${org.name}, ${org.role}.`
    : `Projects and work at ${org.name}, ${org.role}.`;
  const image = ogUrl({
    title: org.name,
    subtitle: org.role,
    type: "project",
    label: "Experience",
    meta: formatPeriod(org.period),
  });

  return {
    title: `${org.name} · Work`,
    description,
    alternates: { canonical: `${baseUrl}work/${org.slug}` },
    openGraph: { title: org.name, description, url: `${baseUrl}work/${org.slug}`, images: [{ url: image }] },
    twitter: { card: "summary_large_image", title: org.name, description, images: [image] },
  };
}

export default async function OrgPage({ params }: { params: Promise<{ org: string }> }) {
  const { org: orgSlug } = await params;
  const org = getOrganization(orgSlug);
  if (!org) notFound();
  // Below the header an org has one thing: its story (products and case
  // studies), its projects, or, with nothing to open, a short written log.
  const story = getOrgStory(orgSlug);
  const diary = getDiary(orgSlug);
  const intro = story?.intro ?? org.description;

  return (
    <main className="py-page">
      <Breadcrumbs
        trail={[
          { name: "Work", path: "#experience" },
          { name: org.name, path: `work/${org.slug}` },
        ]}
      />
      <Container width="reading" className="space-y-section">
        {/* ── Header ─────────────────────────────────────────────────
            Name, the intro, one meta line. */}
        <header className="space-y-after-heading">
          <div className="flex items-center gap-3">
            <span className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-elevated ring-1 ring-border">
              <Image src={org.logo} alt="" fill sizes="40px" className="object-cover" />
            </span>
            <h1 className="work-title">{org.name}</h1>
          </div>
          {intro && (
            <p className="text-reading text-muted-foreground">{intro}</p>
          )}
          <MetaLine
            items={[
              org.role,
              engagementLabel(org.employment, org.workMode),
              <span key="period" className="tabular-nums">{formatPeriod(org.period)}</span>,
              formatTenure(org.period),
              ...orgLinks(org).map((l) => <MetaLink key={l.label} href={l.href} label={l.label} />),
            ]}
          />
        </header>

        {/* With nothing else to show, the org's highlights, as plain text. */}
        {!story && !diary && org.projects.length === 0 && org.highlights.length > 0 && (
          <section className="space-y-after-heading">
            <h2 className="work-label">Highlights</h2>
            <ul className="space-y-1.5">
              {org.highlights.map((h, i) => (
                <li key={i} className="work-item">{h}</li>
              ))}
            </ul>
          </section>
        )}

        {/* ── Projects, on the homepage's card. ────────────────────────── */}
        {org.projects.length > 0 && (
          <section className="space-y-after-heading">
            <div className="flex items-baseline justify-between gap-4">
              <h2 className="work-label">Projects</h2>
              <span className="text-sm text-subtle tabular-nums">
                {org.projects.length} shipped
              </span>
            </div>
            <ul className="grid grid-cols-2 gap-x-3.5 gap-y-heading sm:grid-cols-3">
              {org.projects.map((p) => (
                <li key={p.id}>
                  <ProjectCard {...workProjectToCard(org.slug, p)} wide sizes="(max-width: 639px) 46vw, 204px" />
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* ── Products, each with its case studies. The ids are anchors
            other pages link to. ───────────────────────────────────────── */}
        {story && (
          <ol className="space-y-section">
            {story.products.map((product) => (
              <li key={product.id} id={product.id} className="scroll-mt-20">
                <ProductBlock product={product} studies={studiesFor(org.slug, product.id)} />
              </li>
            ))}
          </ol>
        )}

        {/* ── The written log: each title is the entry's h2. ───────────── */}
        {diary && (
          <ol id="diary" className="scroll-mt-16 space-y-section">
            {diary.featured.map((entry) => (
              <li key={entry.id} id={entry.id} className="scroll-mt-20">
                <DiaryEntry entry={entry} />
              </li>
            ))}
          </ol>
        )}
      </Container>
    </main>
  );
}
