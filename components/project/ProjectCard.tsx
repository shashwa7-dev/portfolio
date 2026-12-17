import Image from "next/image";
import Link from "next/link";
import GalleryFrame from "@/components/common/GalleryFrame";
import type { ProjectCardData } from "@/lib/projectCards";

/**
 * The one project card: the framed picture with its partner marks, then the
 * name. The homepage's Work and Projects galleries and the org pages all use
 * it, so never draw a second one. `wide` keeps 16:9 pictures uncropped.
 */
export default function ProjectCard({
  slug,
  href,
  title,
  thumbnail,
  wide = false,
  sizes = "(max-width: 704px) 30vw, 204px",
}: Omit<ProjectCardData, "tagline"> & { wide?: boolean; sizes?: string }) {
  return (
    <Link href={href} className="home-link block text-base">
      <GalleryFrame enabled slug={slug} title={title}>
        <Image
          src={thumbnail}
          width={wide ? 640 : 400}
          height={wide ? 360 : 250}
          sizes={sizes}
          alt=""
          className={`${wide ? "aspect-video" : "aspect-8/5"} w-full rounded-lg object-cover`}
        />
      </GalleryFrame>
      <span className="home-link-label">{title}</span>
    </Link>
  );
}
