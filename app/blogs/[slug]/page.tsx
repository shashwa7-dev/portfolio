import Breadcrumbs from "@/components/layout/Breadcrumbs";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "@phosphor-icons/react/ssr";
import { CustomMDX } from "@/components/common/mdx";
import StickyScrollSpyTOC from "@/components/common/StickyScrollSpyTOC";
import { tocFromMdx } from "@/lib/toc";
import { readingTime } from "@/lib/readingTime";
import { formatDate, getBlogPosts } from "../utils";
import { baseUrl } from "@/app/sitemap";
import { ogUrl, blogPostingLd } from "@/lib/seo";
import { Badge } from "@/components/ui/badge";
import Container from "@/components/layout/Container";
import CopyMarkdown from "@/components/common/CopyMarkdown";

export async function generateStaticParams() {
  let posts = getBlogPosts();

  return posts.map((post) => ({
    slug: post.slug,
  }));
}

export async function generateMetadata(props: any) {
  const params = await props.params;
  let post = getBlogPosts().find((post) => post.slug === params.slug);
  if (!post) {
    return;
  }

  let { title, publishedAt: publishedTime, summary: description } = post.metadata;

  /**
   * Always the generated card, never the post's `image`.
   *
   * `image` is the thumbnail the blog index draws beside the excerpt, and it is
   * cropped and composed for that job: a wide screenshot that reads fine at
   * 96px in a list and arrives as an unlabelled, off-ratio picture when it is
   * blown up to 1200x630 in a timeline. Sharing a post that happened to carry a
   * thumbnail therefore looked nothing like sharing one that did not.
   *
   * The card gets the post's own summary as its brief, plus the two facts a
   * reader weighs before opening a link: how long it is, and how old it is.
   * `image` keeps its real job in the index and in the BlogPosting schema,
   * where a genuine photograph beats a text card.
   */
  let ogImage = ogUrl({
    title,
    subtitle: description,
    type: "post",
    meta: `${readingTime(post.content)} min read · ${formatDate(publishedTime, false)}`,
  });

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "article",
      publishedTime,
      url: `${baseUrl}blogs/${post.slug}`,
      images: [
        {
          url: ogImage,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
    alternates: { canonical: `${baseUrl}blogs/${post.slug}` },
  };
}

export default async function Blog(props: any) {
  const params = await props.params;
  const posts = getBlogPosts().sort((a, b) =>
    new Date(a.metadata.publishedAt) > new Date(b.metadata.publishedAt) ? -1 : 1
  );
  const index = posts.findIndex((p: any) => p.slug === params.slug);
  const post = index === -1 ? undefined : posts[index];

  if (!post) {
    notFound();
  }

  // Sorted newest first, so the next entry is the older post and the previous
  // entry is the newer one. Labelled by age rather than by array direction,
  // because "next" is ambiguous to a reader and "older" is not.
  const older = posts[index + 1];
  const newer = posts[index - 1];
  const toc = tocFromMdx(post.content);

  return (
    <main className="py-page">
      <Breadcrumbs
        trail={[
          { name: "Blog", path: "blogs" },
          { name: post.metadata.title, path: `blogs/${post.slug}` },
        ]}
      />
      <Container width="reading" className="relative">
        <script
          type="application/ld+json"
          suppressHydrationWarning
          dangerouslySetInnerHTML={{ __html: JSON.stringify(blogPostingLd(post)) }}
        />
        <h1 className="text-lg font-semibold text-balance">{post.metadata.title}</h1>
        <div className="mt-caption flex items-center gap-2 font-sans text-xs text-muted-foreground">
          <span>{formatDate(post.metadata.publishedAt)}</span>
          <span aria-hidden className="text-border-strong">
            ·
          </span>
          <span>{readingTime(post.content)} min read</span>
        </div>
        <div className="flex gap-2 flex-wrap mt-3">
          {JSON.parse(post.metadata.tags).map((tag: string, id: number) => (
            <Badge key={id} variant="secondary" className="text-foreground">
              {tag}
            </Badge>
          ))}
        </div>

        {post.metadata.image && (
          <div className="relative mt-6 aspect-video w-full overflow-hidden rounded-lg border border-border bg-elevated">
            <Image
              src={post.metadata.image}
              alt=""
              fill
              priority
              sizes="(max-width: 704px) calc(100vw - 36px), 660px"
              className="object-cover grayscale transition-[filter] duration-base ease-out hover:grayscale-0"
            />
          </div>
        )}
        {/* Derived from the source rather than the DOM, so it is server
            rendered and costs no layout pass. It returns null on a post with no
            headings, which is why there is no guard here. */}
        <StickyScrollSpyTOC sections={toc} />
        <article className="prose mt-heading">
          <CustomMDX source={post.content} />
        </article>

        <CopyMarkdown slug={post.slug} />

        {/* Post neighbours. Rendered only when a neighbour exists, so at one post
            this emits nothing at all rather than an empty bordered block. It is
            the machinery that pays off from the second post onward. */}
        {(newer || older) && (
          <nav
            aria-label="More posts"
            className="mt-section grid gap-3 border-t border-border pt-6 sm:grid-cols-2"
          >
            {newer ? (
              <Link
                href={`/blogs/${newer.slug}`}
                className="group flex flex-col gap-1 rounded-lg border border-border bg-card p-3.5 transition-colors duration-base ease-out hover:border-border-strong"
              >
                <span className="flex items-center gap-1.5 font-sans text-xs text-subtle">
                  <ArrowLeft className="h-3 w-3" /> Newer
                </span>
                <span className="text-sm text-foreground">
                  {newer.metadata.title}
                </span>
              </Link>
            ) : (
              <span />
            )}

            {older && (
              <Link
                href={`/blogs/${older.slug}`}
                className="group flex flex-col gap-1 rounded-lg border border-border bg-card p-3.5 text-right transition-colors duration-base ease-out hover:border-border-strong sm:col-start-2"
              >
                <span className="flex items-center justify-end gap-1.5 font-sans text-xs text-subtle">
                  Older <ArrowRight className="h-3 w-3" />
                </span>
                <span className="text-sm text-foreground">
                  {older.metadata.title}
                </span>
              </Link>
            )}
          </nav>
        )}
      </Container>
    </main>
  );
}
