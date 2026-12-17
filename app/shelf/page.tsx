import Breadcrumbs from "@/components/layout/Breadcrumbs";
import type { Icon } from "@phosphor-icons/react";
import { DeviceMobile, Laptop } from "@phosphor-icons/react/ssr";
import Container from "@/components/layout/Container";
import Label from "@/components/layout/Label";
import RoasterPicker from "@/components/shelf/RoasterPicker";
import GearTimeline from "@/components/shelf/GearTimeline";
import { bookmarks } from "@/lib/bookmarks";
import { getPlaylist, PLAYLIST_URL } from "@/lib/playlist";
import OnRepeat from "@/components/shelf/OnRepeat";
import ShelfRow, { ProductShot, ShelfLink, ShelfSection } from "@/components/shelf/ShelfRow";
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
        <header className="space-y-caption">
          <Label>Shelf</Label>
          <h1 className="work-title">Coffee, gear and music</h1>
        </header>

        <ShelfSection title="Coffee" link={<ShelfLink href="/coffee">How I got into it</ShelfLink>}>
          <p className="text-muted-foreground">I like dark, chocolatey roasts with nutty notes. The ratings reflect my taste.</p>
          <RoasterPicker />
        </ShelfSection>

        <ShelfSection title="Gear">
          <GearTimeline />
        </ShelfSection>

        <ShelfSection title="Everyday">
          {setup.map((item) => (
            <ShelfRow key={item.name} picture={<Tile icon={item.kind === "Phone" ? DeviceMobile : Laptop} />} name={item.name} sub={item.kind} fact={item.role}>
              <p>{item.note}</p>
            </ShelfRow>
          ))}
          {scents.map((scent) => (
            <ShelfRow key={scent.name} picture={<ProductShot src={scent.image} />} name={scent.name} sub={`by ${scent.house}`} fact="Scent">
              <p>{scent.note}</p>
            </ShelfRow>
          ))}
        </ShelfSection>

        {tracks.length > 0 && (
          <ShelfSection title="On repeat" link={<ShelfLink href={PLAYLIST_URL}>Full playlist</ShelfLink>}>
            <OnRepeat tracks={tracks} />
          </ShelfSection>
        )}

        {SHOW_BOOKMARKS && (
          <ShelfSection title="Bookmarks">
            <ul className="space-y-paragraph">
              {bookmarks.map((b) => (
                <li key={b.url}>
                  <ShelfLink href={b.url}>{b.title}</ShelfLink>
                  <p className="mt-caption text-muted-foreground">{b.why}</p>
                </li>
              ))}
            </ul>
          </ShelfSection>
        )}

        <ShelfSection title="Books" link={<ShelfLink href="/books">What I’m reading</ShelfLink>} />
      </Container>
    </main>
  );
}

/** Stands in for a picture where there isn't one. */
function Tile({ icon: Glyph }: { icon: Icon }) {
  return (
    <span className="grid size-11 place-items-center rounded-lg bg-elevated text-muted-foreground">
      <Glyph aria-hidden className="size-4.5" />
    </span>
  );
}
