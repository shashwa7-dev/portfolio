import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "@phosphor-icons/react/ssr";
import GalleryFrame from "@/components/common/GalleryFrame";
import type { ProjectCardData } from "@/lib/projectCards";

export default function ProjectShowcaseCard({ project, index }: { project: ProjectCardData; index: number }) {
  return (
    <li>
      <Link
        href={project.href}
        className="home-link group flex min-h-12 items-center gap-3 rounded-md sm:gap-4"
      >
        <span aria-hidden className="font-sans text-xs tabular-nums text-subtle">
          {String(index + 1).padStart(2, "0")}
        </span>
        <h3 className="flex min-w-0 flex-1 items-center gap-1 text-base font-normal">
          <span className="home-link-label">{project.title}</span>
          <ArrowUpRight aria-hidden className="size-3.5 shrink-0 text-subtle group-hover:text-foreground" />
        </h3>
        <span className="sr-only">{project.tagline}</span>
        <GalleryFrame enabled compact slug={project.slug} title={project.title}>
          <Image
            src={project.thumbnail}
            alt=""
            width={160}
            height={90}
            sizes="80px"
            className="block aspect-video w-full object-cover"
          />
        </GalleryFrame>
      </Link>
    </li>
  );
}
