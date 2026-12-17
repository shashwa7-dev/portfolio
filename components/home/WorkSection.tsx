import GalleryFrame from "@/components/common/GalleryFrame";
import Image from "next/image";
import Link from "next/link";
import HomeSection from "@/components/home/HomeSection";
import RowLink from "@/components/home/RowLink";
import WorkPreviewVideo from "@/components/home/WorkPreviewVideo";
import ProjectCard from "@/components/project/ProjectCard";
import { workProjectToCard } from "@/lib/projectCards";
import { formatPeriod } from "@/lib/tenure";
import { getOrganization, organizations } from "@/lib/workData";

export default function WorkSection({ layout }: { layout?: "gallery" | "original" } = {}) {
  const gallery = layout === "gallery";
  const coinbase = layout
    ? getOrganization("dehidden")?.projects.find(({ slug }) => slug === "coinbase-polygon-nft")
    : undefined;

  return (
    <HomeSection id="experience" title="Work" count={`${organizations.length} roles`}>
      {layout && (
        <ul
          className={gallery ? "mb-heading grid grid-cols-2 gap-3.5 text-base" : "home-work-previews"}
          aria-label="Selected case studies"
        >
          <li className="relative">
            <GalleryFrame enabled={gallery} slug="sloosh" title="Sloosh">
              <WorkPreviewVideo
                src="/projects/sloosh-preview.mp4"
                poster="/projects/sloosh-preview.jpg"
                title="Sloosh"
              />
            </GalleryFrame>
            <Link href="/work/shopos#sloosh" className="home-link after:absolute after:inset-0">
              <span className="home-link-label">Sloosh</span>
            </Link>
          </li>
          {coinbase && (
            <li>
              {gallery ? (
                <ProjectCard
                  {...workProjectToCard("dehidden", coinbase)}
                  wide
                  sizes="(max-width: 704px) 46vw, 310px"
                />
              ) : (
                <Link href={`/work/dehidden/${coinbase.slug}`} className="home-link block">
                  <Image
                    src={coinbase.thumbnail}
                    alt=""
                    width={640}
                    height={400}
                    sizes="(max-width: 520px) 72vw, 320px"
                    className="aspect-video w-full rounded-lg object-cover"
                  />
                  <span className="home-link-label">{coinbase.shortTitle ?? coinbase.title}</span>
                </Link>
              )}
            </li>
          )}
        </ul>
      )}
      <ul>
        {organizations.map((org) => (
          <RowLink
            key={org.id}
            href={`/work/${org.slug}`}
            title={org.name}
            meta={formatPeriod(org.period)}
            description={org.summary}
            media={
              <span className="relative size-6 shrink-0 overflow-hidden rounded-[4.5px] ring-1 ring-line">
                <Image src={org.logo} alt="" fill sizes="24px" className="object-cover" />
              </span>
            }
            noteId={org.slug}
          />
        ))}
      </ul>
    </HomeSection>
  );
}
