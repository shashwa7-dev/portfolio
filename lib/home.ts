import type { TSideProject } from "./projectsData";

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
