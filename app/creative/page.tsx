import Breadcrumbs from "@/components/layout/Breadcrumbs";
import FilmCard from "@/components/creative/FilmCard";
import Container from "@/components/layout/Container";
import { baseUrl } from "@/app/sitemap";
import { films } from "@/lib/creative";
import { filmImage } from "@/lib/seo";

const TITLE = "Creative";
const DESCRIPTION = "Films and other things I make for fun, and how each one got made.";
const images = [filmImage(films[0])];

export const metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: `${baseUrl}creative` },
  openGraph: { type: "website", siteName: "offcod8", title: TITLE, description: DESCRIPTION, url: `${baseUrl}creative`, images },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images },
};

export default function CreativePage() {
  return (
    <main className="py-page">
      <Breadcrumbs trail={[{ name: TITLE, path: "creative" }]} className="mx-auto max-w-[1080px] px-gutter" />
      <Container width="wide">
        <h1 className="type-page">{TITLE}</h1>
        <p className="type-lead mt-2 text-muted-foreground">{DESCRIPTION}</p>
        <ul className="mt-8 grid gap-8">
          {films.map((film, i) => (
            <li key={film.slug}><FilmCard film={film} first={i === 0} /></li>
          ))}
        </ul>
      </Container>
    </main>
  );
}
