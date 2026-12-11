import Link from "next/link";
import { getBlogPosts } from "@/app/blogs/utils";
import { heroIndex } from "@/lib/homepage/content";
import { sideProjects } from "@/lib/projectsData";
import { organizations } from "@/lib/workData";

/**
 * The first screen's index: where to go next, each with a count from the
 * data. Below 1024px its rows are 23px at the phone scale k, in the smaller
 * sans step.
 */
export default function HeroIndex() {
  const items = heroIndex({
    orgs: organizations.length,
    projects: sideProjects.length,
    posts: getBlogPosts().length,
  });
  return (
    <nav aria-label="Index" className="-mt-1">
      <ul>
        {items.map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              className="home-link flex h-[clamp(18.9px,5.897vw,25.3px)] items-center justify-between gap-(--s-2) text-ui lg:h-7 lg:text-body"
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
