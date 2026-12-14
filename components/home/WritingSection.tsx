import { getBlogPosts } from "@/app/blogs/utils";
import HomeSection from "@/components/home/HomeSection";
import RowLink from "@/components/home/RowLink";
import { latestPosts } from "@/lib/home";

/** "Aug 2026": the short form the homepage uses for dates. */
function shortDate(iso: string): string {
  const d = new Date(iso.includes("T") ? iso : `${iso}T00:00:00`);
  return d.toLocaleDateString("en-US", { month: "short", year: "numeric" });
}

/** The latest three posts: title and month. The full list lives on /blogs. */
export default function WritingSection() {
  const posts = latestPosts(getBlogPosts(), 3);
  if (posts.length === 0) return null;
  return (
    <HomeSection id="writing" title="Writing" count={`${posts.length} latest`} href="/blogs" linkLabel="All writing">
      <ul>
        {posts.map((post) => (
          <RowLink
            key={post.slug}
            href={`/blogs/${post.slug}`}
            title={post.metadata.title}
            meta={shortDate(post.metadata.publishedAt)}
          />
        ))}
      </ul>
    </HomeSection>
  );
}
