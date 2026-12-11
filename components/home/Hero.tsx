import DockAway from "@/components/home/DockAway";
import GetInTouch from "@/components/home/GetInTouch";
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
 * The homepage's first screen: a hairline grid over 100dvh (taller only on a
 * short screen, where the matrix needs the room), its columns and rows on
 * the fractions in lib/homepage/grid.ts (the "Homepage grid" block in
 * app/globals.css). The lines are the cells' own borders (L3 beside the
 * matrix is the matrix box's own background), so no line ever runs through
 * a block of text: L3 stops at the stats, which the 12+ stat spans. The contact cell spans L3 to the edge and
 * holds the mail and copy buttons (GetInTouch); from 1280px the starter pack
 * badge hangs in it beside them, from a layer over the whole hero, so its
 * swing is clipped only by the first screen, and its hologram is not shown
 * there. Below 1280px the hologram fills it. The section itself is
 * HeroInteractions, the client island for the cell highlight, the stat
 * spotlight and the dot tooltips. DockAway keeps the global dock hidden
 * while this screen is in view.
 *
 * Below 1024px the same cells stack on the phone grid (app/globals.css):
 * margin lines at --m, a middle line at 60%, identity beside the hologram
 * (there the mail link itself), the wordmark beside the tag, the lede beside
 * the index, the stats 2 + 1, the key, the timeline on its own sideways
 * scroller, then the strip. The empty spacer and rule cells are not shown.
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
      <div data-cell="identity" className="home-cell">
        <Identity />
      </div>
      <Wordmark />
      <div data-cell="contact" data-badge-cell className="home-cell">
        <GetInTouch />
      </div>

      <div data-cell="gap-left" aria-hidden className="home-cell" />
      <div data-cell="lede" className="home-cell">
        <p className="max-w-[34ch] text-row leading-normal text-pretty">{LEDE}</p>
      </div>
      <div data-cell="gap-mid" aria-hidden className="home-cell" />
      <div data-cell="index" className="home-cell">
        <HeroIndex />
      </div>

      {/* The key's cell: the key itself is drawn by Matrix, in the matrix's
          container so it shares the dots' pitch, and placed here by CSS. */}
      <div data-cell="key" aria-hidden className="home-cell" />
      {/* L2 and L4 through the stats row, under the stats cell that spans
          them. L3 would cross the 12+ caption and its evidence, so it is
          drawn only beside the matrix (on `.matrix`, app/globals.css). */}
      <div data-rule="2" aria-hidden className="home-cell" />
      <div data-rule="4" aria-hidden className="home-cell" />
      <div data-cell="stats" className="home-cell">
        <Stats timeline={timeline} />
        <Matrix timeline={timeline} />
      </div>

      <div data-cell="strip" className="home-cell">
        <Strip />
      </div>

      {/* Hides the global dock until the visitor is past 85% of this screen. */}
      <DockAway />

      {/* The starter pack badge (desktop only), measured against the contact
          cell and its buttons. Last, so its links and toggle follow the
          hero's own in tab order. Takes no layout space; only the card takes
          the pointer. Contents: lib/starter-pack/config.ts. */}
      <div className="home-badge">
        <StarterPackMount variant="hang" />
      </div>
    </HeroInteractions>
  );
}
