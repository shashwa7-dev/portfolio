import type { Metadata } from "next";
import { ogUrl } from "@/lib/seo";
import { baseUrl } from "@/app/sitemap";
import ViceHuntRoute from "@/components/vice-hunt/ViceHuntRoute";

const image = ogUrl({ title: "Vice Hunt", subtitle: "A GTA VI tribute mini-game" });

export const metadata: Metadata = {
  title: "Vice Hunt",
  description: "A small shooting gallery on a Vice City beach.",
  alternates: { canonical: `${baseUrl}vice-hunt` },
  openGraph: {
    title: "Vice Hunt",
    description: "A GTA VI tribute mini-game. Play now.",
    url: `${baseUrl}vice-hunt`,
    siteName: "offcod8",
    type: "website",
    images: [{ url: image, width: 1200, height: 630, alt: "Vice Hunt, a GTA VI tribute mini-game" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Vice Hunt",
    description: "A GTA VI tribute mini-game. Play now.",
    images: [image],
  },
  /** Not in the sitemap and noindexed; the global footer links to it ("Play Vice Hunt") on every route. */
  robots: { index: false, follow: false },
};

/**
 * Vice Hunt on its own URL: the full-screen game (entry, play, results),
 * loaded straight away; Back to site goes to the homepage.
 */
export default function ViceHuntPage() {
  return <ViceHuntRoute />;
}
