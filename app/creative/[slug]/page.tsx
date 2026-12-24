import type { Metadata } from "next";
import { notFound } from "next/navigation";
import FilmPage from "@/components/creative/FilmPage";
import { baseUrl } from "@/app/sitemap";
import { films, getFilm } from "@/lib/creative";
import { filmImage, videoLd } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return films.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const film = getFilm((await params).slug);
  if (!film) return {};
  const url = `${baseUrl}creative/${film.slug}`;
  const { title, description } = film.share;
  const images = [filmImage(film)];
  return {
    title: film.title,
    description,
    alternates: { canonical: url },
    openGraph: { type: "article", siteName: "offcod8", publishedTime: film.date, title, description, url, images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export default async function Page({ params }: Props) {
  const film = getFilm((await params).slug);
  if (!film) notFound();
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(videoLd(film)).replace(/</g, "\\u003c") }}
      />
      <FilmPage film={film} />
    </>
  );
}
