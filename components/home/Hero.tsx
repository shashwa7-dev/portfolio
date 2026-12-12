import DockAway from "@/components/home/DockAway";
import HeroIndex from "@/components/home/HeroIndex";
import HeroInteractions from "@/components/home/HeroInteractions";
import Identity from "@/components/home/Identity";
import Matrix from "@/components/home/Matrix";
import Stats from "@/components/home/Stats";
import Strip from "@/components/home/Strip";
import Wordmark from "@/components/home/Wordmark";
import StarterPackMount from "@/components/starter-pack/StarterPackMount";
import { LEDE } from "@/lib/homepage/content";
import { buildTimeline } from "@/lib/homepage/timeline";
import { sideProjects } from "@/lib/projectsData";
import { location } from "@/lib/siteLinks";
import { heroStats } from "@/lib/stats";
import { organizations } from "@/lib/workData";

/** The project the 1M+ stat points at, lit as its evidence on the matrix. */
const reachSlug = heroStats.flatMap((s) => (s.evidence.kind === "project" ? [s.evidence.slug] : []))[0];

/**
 * The homepage's first screen, on one spine (spec
 * 2026-12-11-intro-two-column): L1, the line every section below splits
 * at, then three equal content columns, over exactly --hero-h (the
 * viewport, floored at 640px); it never grows, so the strip is always in
 * the first view. Its columns and rows are the fractions in
 * lib/homepage/grid.ts (the "Homepage grid" block in app/globals.css). Left
 * of the spine is about him: the identity cell (name, role, clock, the mail
 * and copy buttons at its foot, and from 1280px the starter pack badge
 * hanging in it) over the matrix's key. Right of it is the work: the
 * wordmark across, the lede and the index, a cell per stat, the timeline.
 * The strip runs under both. The lines are the cells' own borders, so no
 * line runs through text. The section itself is HeroInteractions, the
 * client island for the cell highlight, the stat spotlight and the dot
 * tooltips. DockAway keeps the global dock hidden while this screen is in
 * view.
 *
 * Below 1024px the same cells stack in this source order, which is the
 * reading order (identity and its buttons, the wordmark, the lede, the
 * index as a 2 x 2, the stats side by side, the timeline, the strip); the
 * phone block of app/globals.css lays them, and the matrix's key sits above
 * its scroller.
 */
export default function Hero() {
  // "Now" is the render time: the homepage is static and regenerated daily
  // (`revalidate` in app/page.tsx), so the matrix rolls over within a day.
  const timeline = buildTimeline({
    organizations,
    sideProjects,
    now: new Date(),
    timeZone: location.timeZone,
    reachSlug,
  });
  return (
    <HeroInteractions data-hero aria-label="Introduction" className="home-hero">
      {/* The kitchen photo behind the whole first screen: decorative, masked
          and placed by CSS from 1024px, under every cell. Four copies
          stacked, blurriest at the bottom and the sharp one on top, so the
          fading edges melt into soft focus (CSS masks crossfade them; the
          copies are baked by npm run home:backdrop-blur). */}
      <div aria-hidden className="home-backdrop">
        {["-b3", "-b2", "-b1", ""].map((suffix) => (
          // eslint-disable-next-line @next/next/no-img-element -- decorative CSS-masked backdrop, off the LCP path
          <img key={suffix} src={`/home/backdrop-kitchen${suffix}.webp`} alt="" width={900} height={1029} loading="lazy" decoding="async" />
        ))}
      </div>
      <div data-cell="identity" data-badge-cell className="home-cell">
        <Identity />
      </div>
      <Wordmark />
      <div data-cell="lede" className="home-cell">
        <p className="max-w-[34ch] text-row leading-normal text-pretty">{LEDE}</p>
      </div>
      <div data-cell="index" className="home-cell">
        <HeroIndex />
      </div>

      {/* The key's cell: the key itself is drawn by Matrix, in the matrix's
          container so it shares the dots' pitch, and placed here by CSS. */}
      <div data-cell="key" aria-hidden className="home-cell" />
      <Stats timeline={timeline} />
      <div data-cell="timeline" className="home-cell">
        <Matrix timeline={timeline} />
      </div>

      <div data-cell="strip" className="home-cell">
        <Strip />
      </div>

      {/* Hides the global dock until the visitor is past 85% of this screen. */}
      <DockAway />

      {/* The starter pack badge (desktop only), measured against the
          identity cell, its name block and its buttons. Last, so its links
          and toggle follow the hero's own in tab order. Takes no layout
          space; only the card takes the pointer. Contents:
          lib/starter-pack/config.ts. */}
      <div className="home-badge">
        <StarterPackMount variant="hang" />
      </div>
    </HeroInteractions>
  );
}
