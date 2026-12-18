import Link from "next/link";
import { ArrowUpRight } from "@phosphor-icons/react/ssr";
import { formatDate, type getBlogPosts } from "@/app/blogs/utils";
import { readingTime } from "@/lib/readingTime";
import PostGlyph from "@/components/blog/PostGlyph";

export function BlogPosts({ posts }: { posts: ReturnType<typeof getBlogPosts> }) {
  return (
    <ul className="space-y-entry sm:space-y-2">
      {posts.map(({ slug, metadata, content }) => (
        <li key={slug}>
          <Link
            href={`/blogs/${slug}`}
            className="home-link group flex min-h-11 flex-col justify-center gap-caption sm:flex-row sm:items-center sm:justify-between sm:gap-4"
          >
            <PostGlyph slug={slug} className="hidden w-24 shrink-0 sm:block" />
            <span className="flex items-baseline gap-1 text-base sm:min-w-0 sm:flex-1">
              <span className="home-link-label">{metadata.title}</span>
              <ArrowUpRight aria-hidden className="size-3.5 shrink-0 self-center text-subtle group-hover:text-foreground" />
            </span>
            <span className="flex shrink-0 items-center gap-2 text-xs tabular-nums text-muted-foreground">
              <time dateTime={metadata.publishedAt}>{formatDate(metadata.publishedAt)}</time>
              <span aria-hidden>·</span>
              {readingTime(content)} min read
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
