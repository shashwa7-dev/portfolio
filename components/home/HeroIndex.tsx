import Link from "next/link";
import { getBlogPosts } from "@/app/blogs/utils";
import { heroIndex } from "@/lib/homepage/content";
import { sideProjects } from "@/lib/projectsData";
import { organizations } from "@/lib/workData";

/**
 * The first screen's index: where to go next, each with a count from the
 * data. Below 1024px it is a 2 x 2 of cells, each at least 52px tall at the
 * phone scale k, in the smaller sans step (the "Homepage grid" block in
 * app/globals.css lays it); from 1024px a column of 28–42px rows.
 */
export default function HeroIndex({ localSectionLinks }: { localSectionLinks?: boolean }) {
  const items = heroIndex({
    orgs: organizations.length,
    projects: sideProjects.length,
    posts: getBlogPosts().length,
  });
  return (
    <nav aria-label="Index">
      <ul>
        {items.map((item) => (
          <li key={item.href}>
            <Link
              href={localSectionLinks && item.href.startsWith("/#") ? item.href.slice(1) : item.href}
              className="home-link flex items-center justify-between gap-(--s-2) text-ui lg:text-body"
            >
              <span className="home-link-label">{item.label}</span>
              <span
                aria-hidden={/\d/.test(item.count) ? undefined : true}
                className="font-mono text-meta tabular-nums text-subtle"
              >
                {item.count}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
