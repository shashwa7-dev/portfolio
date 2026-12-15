import { projectHref, type TSideProject } from "@/lib/projectsData";
import type { TProject } from "@/lib/workData";

export type ProjectCardData = {
  slug: string;
  href: string;
  title: string;
  tagline: string;
  thumbnail: string;
};

export function sideProjectToCard(p: TSideProject): ProjectCardData {
  return {
    slug: p.slug,
    href: projectHref(p),
    title: p.title,
    tagline: p.tagline,
    thumbnail: p.thumbnail,
  };
}

export function workProjectToCard(orgSlug: string, p: TProject): ProjectCardData {
  return {
    slug: p.slug,
    href: `/work/${orgSlug}/${p.slug}`,
    title: p.shortTitle || p.title,
    tagline: p.description,
    thumbnail: p.thumbnail,
  };
}
