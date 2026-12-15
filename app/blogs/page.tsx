import Breadcrumbs from "@/components/layout/Breadcrumbs";
import { BlogPosts } from "../../components/BlogPosts";
import Container from "@/components/layout/Container";
import { getBlogPosts } from "@/app/blogs/utils";
import { baseUrl } from "@/app/sitemap";
import { blogLd, ogUrl } from "@/lib/seo";

const BLOG_OG = ogUrl({
  title: "Blog",
  subtitle: "Thoughts, learnings, and things I find interesting.",
  type: "post",
});

export const metadata = {
  title: "Blog",
  description: "Thoughts, learnings, and things I find interesting.",
  alternates: { canonical: `${baseUrl}blogs` },
  openGraph: {
    title: "Blog",
    description: "Thoughts, learnings, and things I find interesting.",
    images: [{ url: BLOG_OG }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Blog",
    description: "Thoughts, learnings, and things I find interesting.",
    images: [BLOG_OG],
  },
};

export default function Page() {
  const posts = getBlogPosts().sort((a, b) =>
    new Date(a.metadata.publishedAt) > new Date(b.metadata.publishedAt) ? -1 : 1
  );

  return (
    <main className="py-page">
      <Breadcrumbs trail={[{ name: "Blog", path: "blogs" }]} />
      <script
        type="application/ld+json"
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: JSON.stringify(blogLd(posts)) }}
      />
      <Container width="reading" className="space-y-heading">
        <h1 className="text-lg font-semibold">Blog</h1>
        <BlogPosts posts={posts} />
      </Container>
    </main>
  );
}
