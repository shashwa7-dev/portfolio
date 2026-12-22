import { workProjectToCard, type ProjectCardData } from "./projectCards";
import type { TSideProject } from "./projectsData";
import { getOrganization } from "./workData";

export type FeaturedWork = ProjectCardData & {
  description: string;
  /** Plays in place of the still, with a pause button. */
  video?: string;
};

const coinbase = getOrganization("dehidden")!.projects.find((p) => p.slug === "coinbase-polygon-nft")!;

/** The homepage's Work cards, in order: the first runs the full width, the others share a row. */
export const featuredWork: FeaturedWork[] = [
  {
    href: "/work/shopos/sloosh",
    title: "Sloosh",
    description: "The creator app from ShopOS. It opens on real work you can recreate.",
    thumbnail: "/projects/sloosh-preview.jpg",
    video: "/projects/sloosh-preview.mp4",
    tone: "haldi",
    marks: ["/home/logos/shopos.webp", "/home/logos/sloosh.webp"],
  },
  {
    ...workProjectToCard("dehidden", coinbase),
    description: "1M+ users, and 100K+ claims on day one.",
  },
  {
    href: "/work/shopos/spacelab",
    title: "Spacelab",
    description: "Build AI workflows with all the latest models.",
    thumbnail: "/projects/spacelab-preview.jpg",
    video: "/projects/spacelab-preview.mp4",
    tone: "phiroza",
    marks: ["/home/logos/shopos.webp"],
  },
];

/**
 * The side projects the homepage names, in order, newest first. The full list
 * lives on /projects; the homepage keeps three so the section stays a glance.
 */
export const HOME_PROJECT_SLUGS = ["swoopy", "santul", "kiryoku"] as const;

export function homeProjects(list: TSideProject[]): TSideProject[] {
  return HOME_PROJECT_SLUGS.flatMap((slug) => list.filter((p) => p.slug === slug));
}

/** The newest `limit` posts, newest first, without reordering the input. */
export function latestPosts<T extends { metadata: { publishedAt: string } }>(posts: T[], limit: number): T[] {
  return [...posts]
    .sort((a, b) => new Date(b.metadata.publishedAt).getTime() - new Date(a.metadata.publishedAt).getTime())
    .slice(0, limit);
}
