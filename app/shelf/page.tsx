import Breadcrumbs from "@/components/layout/Breadcrumbs";
import Link from "next/link";
import { ArrowUpRight } from "@phosphor-icons/react/ssr";
import Container from "@/components/layout/Container";
import RoasterPicker from "@/components/shelf/RoasterPicker";
import GearTimeline from "@/components/shelf/GearTimeline";
import { bookmarks } from "@/lib/bookmarks";
import { getPlaylist, PLAYLIST_URL } from "@/lib/playlist";
import OnRepeat from "@/components/shelf/OnRepeat";
import { SpecList, SpecRow } from "@/components/shelf/SpecList";
import { setup, scents } from "@/lib/everyday";
import { baseUrl } from "@/app/sitemap";
import { ogUrl } from "@/lib/seo";

const SHELF_OG = ogUrl({
  title: "Shelf",
  subtitle: "Coffee, gear and music.",
  type: "generic",
  label: "Shelf",
});

export const metadata = {
  title: "Shelf",
  description:
    "My coffee ratings, brewing gear, everyday setup and playlist.",
  alternates: { canonical: `${baseUrl}shelf` },
  openGraph: {
    title: "Shelf",
    description:
      "My coffee ratings, brewing gear, everyday setup and playlist.",
    url: `${baseUrl}shelf`,
    images: [{ url: SHELF_OG }],
  },
  // Without this, Next inherits `twitter` wholesale from the root layout, so a
  // shared link showed the homepage card instead of this page's.
  twitter: {
    card: "summary_large_image",
    title: "Shelf",
    description:
      "My coffee ratings, brewing gear, everyday setup and playlist.",
    images: [SHELF_OG],
  },
};

const SHOW_BOOKMARKS = false;

export default async function ShelfPage() {
  const tracks = await getPlaylist();

  return (
    <main className="py-page">
      <Breadcrumbs trail={[{ name: "Shelf", path: "shelf" }]} />

      <Container width="reading">
        <header className="mb-8">
          <h1 className="text-lg font-semibold">Shelf</h1>
        </header>

        <section>
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">Coffee</h2>
            <span className="inline-flex items-center gap-1.5 text-xs text-subtle">
              <span aria-hidden className="size-1 rounded-full bg-signal" />
              In rotation
            </span>
          </div>
          <p className="mt-after-heading text-reading text-muted-foreground">
            I like dark, chocolatey roasts with nutty notes. The ratings reflect my taste.
          </p>
          <RoasterPicker />
          <div className="mt-heading flex flex-wrap gap-x-6 gap-y-2">
            <Link href="/coffee#roast-picker" className="home-link inline-flex items-center gap-1">
              <span className="home-link-label">Pick a roast</span>
              <ArrowUpRight aria-hidden className="size-3.5 text-subtle" />
            </Link>
            <Link href="/coffee" className="home-link inline-flex items-center gap-1">
              <span className="home-link-label">How I got into coffee</span>
              <ArrowUpRight aria-hidden className="size-3.5 text-subtle" />
            </Link>
          </div>
        </section>

        <section className="mt-article">
          <h2 className="mb-after-heading font-semibold">Coffee gear</h2>
          <GearTimeline />
        </section>

        <section className="mt-article">
          <h2 className="mb-after-heading font-semibold">Everyday</h2>
          <SpecList>
            {setup.map((item) => (
              <SpecRow key={item.name} label={item.role}>
                {item.name}
                {item.note && <p className="mt-caption text-muted-foreground">{item.note}</p>}
              </SpecRow>
            ))}
            {scents.map((scent) => (
              <SpecRow key={scent.name} label="Scent">
                {scent.name} <span className="text-muted-foreground">by {scent.house}</span>
                <p className="mt-caption text-muted-foreground">{scent.note}</p>
              </SpecRow>
            ))}
          </SpecList>
        </section>

        {tracks.length > 0 && (
          <section className="mt-article">
            <div className="mb-after-heading flex items-baseline justify-between gap-3">
              <h2 className="font-semibold">On repeat</h2>
              <a href={PLAYLIST_URL} target="_blank" rel="noopener noreferrer" className="home-link inline-flex items-center gap-1 text-sm">
                <span className="home-link-label">Full playlist</span>
                <ArrowUpRight aria-hidden className="size-3.5 text-subtle" />
              </a>
            </div>
            <OnRepeat tracks={tracks} />
          </section>
        )}

        {SHOW_BOOKMARKS && (
          <section className="mt-article">
            <h2 className="mb-after-heading font-semibold">Bookmarks</h2>
            <ul className="space-y-paragraph">
              {bookmarks.map((b) => (
                <li key={b.url}>
                  <a href={b.url} target="_blank" rel="noopener noreferrer" className="home-link inline-flex items-center gap-1">
                    <span className="home-link-label">{b.title}</span>
                    <ArrowUpRight aria-hidden className="size-3.5 text-subtle" />
                  </a>
                  <p className="mt-caption text-muted-foreground">{b.why}</p>
                </li>
              ))}
            </ul>
          </section>
        )}

        <Link href="/books" className="home-link mt-article inline-flex items-center gap-1">
          <span className="home-link-label">Books I’m reading</span>
          <ArrowUpRight aria-hidden className="size-3.5 text-subtle" />
        </Link>
      </Container>
    </main>
  );
}
