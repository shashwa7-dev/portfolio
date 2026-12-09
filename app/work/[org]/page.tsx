import { notFound } from "next/navigation";
import Image from "next/image";
import { organizations, getOrganization } from "@/lib/workData";
import { getDiary } from "@/lib/diaryData";
import { baseUrl } from "@/app/sitemap";
import Container from "@/components/layout/Container";
import ProjectShowcaseCard from "@/components/ProjectShowcaseCard";
import { workProjectToCard } from "@/lib/projectCards";
import DiaryEntry from "@/components/common/DiaryEntry";
import ProductMark from "@/components/common/ProductMark";
import CollapsibleGrid from "@/components/common/CollapsibleGrid";
import { MetaLine, MetaLink } from "@/components/common/MetaLine";
import { engagementLabel, splitMentions } from "@/lib/orgIntro";
import { formatPeriod, formatTenure } from "@/lib/tenure";
import { breadcrumbLd, ogUrl } from "@/lib/seo";

export async function generateStaticParams() {
  return organizations.map((org) => ({ org: org.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ org: string }> }) {
  const { org: orgSlug } = await params;
  const org = getOrganization(orgSlug);
  if (!org) return { title: "Not Found" };
  const description = `Work, projects, and long-form contributions log at ${org.name}, ${org.role}.`;
  const image = ogUrl({
    title: org.name,
    subtitle: org.role,
    type: "project",
    label: "Experience",
    logo: org.slug,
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
  const diary = getDiary(orgSlug);
  // Only a diary with several entries needs its products linked from the intro.
  const linked = diary && diary.featured.length > 1 ? diary.featured : [];
  const mentions = linked.flatMap((e) => (e.mention ? [{ id: e.id, phrase: e.mention }] : []));
  const logos = new Map(linked.map((e) => [e.id, e.logo]));

  return (
    <main className="pt-8 md:pt-12 pb-8 md:pb-12">
      <script
        type="application/ld+json"
        suppressHydrationWarning
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            breadcrumbLd([
              { name: "Home", path: "" },
              { name: org.name, path: `work/${org.slug}` },
            ])
          ),
        }}
      />
      <Container width="reading" className="space-y-10">
        {/* ── Header ─────────────────────────────────────────────────
            Name, the intro, one meta line. The intro names the org's
            products, and each name links to its entry below, so the page
            needs no separate index (spec 2026-12-09-org-page-trim). */}
        <header className="space-y-4">
          <div className="flex items-center gap-3">
            <span className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-elevated ring-1 ring-border">
              <Image src={org.logo} alt="" fill sizes="40px" className="object-cover" />
            </span>
            <h1 className="text-3xl font-medium tracking-tight">{org.name}</h1>
          </div>
          {org.description && (
            <p className="max-w-[62ch] text-base leading-relaxed text-muted-foreground">
              {splitMentions(org.description, mentions).map((seg, i) =>
                typeof seg === "string" ? (
                  seg
                ) : (
                  <IntroLink key={i} id={seg.id} phrase={seg.phrase} logo={logos.get(seg.id)} />
                )
              )}
            </p>
          )}
          <MetaLine
            items={[
              org.role,
              engagementLabel(org.employment, org.workMode),
              <span key="period" className="tabular-nums">{formatPeriod(org.period)}</span>,
              formatTenure(org.period),
              org.links?.web && <MetaLink key="web" href={org.links.web} label="Site" />,
              org.links?.app && <MetaLink key="app" href={org.links.app} label="App" />,
              org.links?.twitter && <MetaLink key="x" href={org.links.twitter} label="X" />,
              !org.links && org.link && <MetaLink key="link" href={org.link} label="Site" />,
            ]}
          />
        </header>

        {/* Without a diary, the org's highlights, as plain text. */}
        {!diary && org.highlights.length > 0 && (
          <section className="space-y-3">
            <h2 className="text-2xl font-medium tracking-tight">Highlights</h2>
            <ul className="space-y-1.5">
              {org.highlights.map((h, i) => (
                <li key={i} className="flex gap-2.5 text-base text-muted-foreground">
                  <span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-muted-foreground" />
                  {h}
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* ── Projects ───────────────────────────────────────────────── */}
        {org.projects.length > 0 && (
          <section className="space-y-4">
            <div className="flex items-baseline justify-between">
              <h2 className="text-2xl font-medium tracking-tight">Projects</h2>
              <span className="font-label text-xs uppercase tracking-label text-subtle">
                {org.projects.length} shipped
              </span>
            </div>
            <CollapsibleGrid visible={4}>
              {org.projects.map((p) => (
                <ProjectShowcaseCard key={p.id} project={workProjectToCard(org.slug, p)} />
              ))}
            </CollapsibleGrid>
          </section>
        )}

        {/* ── Diary entries: each title is the entry's h2. ───────────── */}
        {diary && (
          <ol id="diary" className="scroll-mt-16 divide-y divide-border">
            {diary.featured.map((entry, idx) => (
              <li key={entry.id} id={entry.id} className="scroll-mt-20 py-10 first:pt-0 last:pb-0">
                <DiaryEntry entry={entry} index={idx + 1} total={diary.featured.length} />
              </li>
            ))}
          </ol>
        )}
      </Container>
    </main>
  );
}

/**
 * A product named in the intro: its mark, then the name, linking to its
 * entry. The mark and the first word never part at a line break.
 */
function IntroLink({ id, phrase, logo }: { id: string; phrase: string; logo?: string }) {
  const [first, ...rest] = phrase.split(" ");
  return (
    <a
      href={`#${id}`}
      className="text-foreground underline decoration-border-strong underline-offset-4 transition-colors duration-fast ease-out hover:decoration-foreground"
    >
      <span className="whitespace-nowrap">
        {logo && <ProductMark src={logo} size={16} className="mr-1 inline-block rounded-sm align-middle" />}
        {first}
      </span>
      {rest.length > 0 && ` ${rest.join(" ")}`}
    </a>
  );
}
