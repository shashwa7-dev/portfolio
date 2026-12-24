import { baseUrl } from "@/app/sitemap";
import type { TFilm } from "@/lib/creative/types";
import type { TSideProject } from "@/lib/projectsData";

/**
 * Stable fragment ids so a crawler can merge nodes emitted from separate
 * <script> blocks, and from separate pages, into one entity.
 *
 * Without them every page's Person block is an unrelated object rather than
 * another reference to the same person, which is the difference between one
 * Knowledge Graph entity and a dozen orphans. The "#fragment" keeps each node's
 * id distinct from the page URL it appears on.
 */
export const JSON_LD_ID = {
  person: `${baseUrl}#person`,
  website: `${baseUrl}#website`,
} as const;

/** Reference to the canonical Person node rather than a restated copy of it. */
const AUTHOR_REF = { "@id": JSON_LD_ID.person } as const;

/**
 * OG images are cached as immutable. Bump the affected card's version when its
 * artwork changes; every type not listed here shares the default.
 */
const OG_VERSION: Record<string, string> = { home: "10", post: "10" };
const OG_VERSION_DEFAULT = "9";

export function ogUrl(p: {
  title: string;
  subtitle?: string;
  type?: string;
  label?: string;
  /** Reading time, date or project details for the byline. */
  meta?: string;
  /** A post's slug: the card draws the post's glyph from it. */
  glyph?: string;
}) {
  const q = new URLSearchParams({ v: p.type && Object.hasOwn(OG_VERSION, p.type) ? OG_VERSION[p.type] : OG_VERSION_DEFAULT });
  q.set("title", p.title);
  if (p.subtitle) q.set("subtitle", p.subtitle);
  if (p.type) q.set("type", p.type);
  if (p.label) q.set("label", p.label);
  if (p.meta) q.set("meta", p.meta);
  if (p.glyph) q.set("glyph", p.glyph);
  return `${baseUrl}og?${q.toString()}`;
}

export function softwareAppLd(p: TSideProject) {
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: p.title,
    description: p.tagline,
    applicationCategory: "DeveloperApplication",
    url: `${baseUrl}${(p.route ?? `/project/${p.slug}`).slice(1)}`,
    author: AUTHOR_REF,
  };
}

export function personLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": JSON_LD_ID.person,
    name: "Shashwat Tripathi",
    url: baseUrl,
    jobTitle: "Frontend / Design Engineer",
    email: "mailto:contact@shashwa7.in",
    sameAs: [
      "https://github.com/shashwa7-dev",
      "https://x.com/offcod8",
      "https://www.linkedin.com/in/shashwa7/",
    ],
  };
}

export function websiteLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": JSON_LD_ID.website,
    name: "Shashwat Tripathi",
    url: baseUrl,
    publisher: AUTHOR_REF,
  };
}

export function faqLd(items: { q: string; a: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((i) => ({
      "@type": "Question",
      name: i.q,
      acceptedAnswer: { "@type": "Answer", text: i.a },
    })),
  };
}

/**
 * The homepage is the entity page for a portfolio, so it should say so rather
 * than leave a crawler to infer it from the Person node alone.
 */
export function profilePageLd() {
  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    "@id": baseUrl,
    mainEntity: AUTHOR_REF,
  };
}

type PostLike = {
  slug: string;
  metadata: { title: string; publishedAt: string; summary: string; image?: string };
};

/**
 * Moved here from an inline block in `app/blogs/[slug]/page.tsx`, so every
 * schema in the app is built in one module. The emitted JSON is unchanged apart
 * from `author`, which now references the canonical Person node instead of
 * restating the name.
 */
export function blogPostingLd(post: PostLike) {
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.metadata.title,
    datePublished: post.metadata.publishedAt,
    dateModified: post.metadata.publishedAt,
    description: post.metadata.summary,
    /**
     * Still prefers the post's own thumbnail, unlike `og:image`, which is
     * always the generated card. The two feed different consumers and want
     * different things: a social preview is a labelled card that has to say
     * what the link is, while this one feeds rich results, where Google asks
     * for a large, representative image of the subject and a card of text is
     * the weaker answer.
     */
    // `baseUrl` carries a trailing slash and frontmatter image paths carry a
    // leading one, so joining them naively emitted "shashwa7.in//projects/...".
    // Breadcrumb paths below are written without the leading slash, which is
    // why only this join needed it stripped.
    image: post.metadata.image
      ? `${baseUrl}${post.metadata.image.replace(/^\//, "")}`
      : ogUrl({ title: post.metadata.title, type: "post" }),
    url: `${baseUrl}blogs/${post.slug}`,
    author: AUTHOR_REF,
  };
}

/** The blog index. Lists its posts so a crawler can discover them from one node. */
export function blogLd(posts: PostLike[]) {
  return {
    "@context": "https://schema.org",
    "@type": "Blog",
    "@id": `${baseUrl}blogs`,
    name: "Blog",
    url: `${baseUrl}blogs`,
    author: AUTHOR_REF,
    blogPost: posts.map((post) => ({
      "@type": "BlogPosting",
      headline: post.metadata.title,
      datePublished: post.metadata.publishedAt,
      description: post.metadata.summary,
      url: `${baseUrl}blogs/${post.slug}`,
    })),
  };
}

/**
 * `trail` runs root first, current page last. Pass paths without the leading
 * slash; they are resolved against `baseUrl`, which already ends in one.
 */
export function breadcrumbLd(trail: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: `${baseUrl}${item.path}`,
    })),
  };
}

/** A film's link preview, drawn by `npm run og:films`. */
export function filmImage(film: TFilm) {
  return { url: `${baseUrl}og/film-${film.slug}.jpg`, width: 1200, height: 630, type: "image/jpeg", alt: film.poster.alt };
}

/** A film's page: what search engines need to show it as a video. */
export function videoLd(film: TFilm) {
  const { youtubeId, minutes, seconds } = film.video;
  return {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: film.title,
    description: film.share.description,
    thumbnailUrl: filmImage(film).url,
    uploadDate: film.date,
    duration: `PT${minutes}M${seconds}S`,
    embedUrl: `https://www.youtube-nocookie.com/embed/${youtubeId}`,
    url: `${baseUrl}creative/${film.slug}`,
    author: AUTHOR_REF,
  };
}
