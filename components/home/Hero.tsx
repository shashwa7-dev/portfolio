import DockAway from "@/components/home/DockAway";
import HeroIndex from "@/components/home/HeroIndex";
import HeroInteractions from "@/components/home/HeroInteractions";
import Identity from "@/components/home/Identity";
import Matrix from "@/components/home/Matrix";
import Pinned from "@/components/home/Pinned";
import Stats, { type StatsLayout } from "@/components/home/Stats";
import Strip from "@/components/home/Strip";
import Wordmark from "@/components/home/Wordmark";
import { LEDE } from "@/lib/homepage/content";
import { buildTimeline } from "@/lib/homepage/timeline";
import { pins } from "@/lib/pins";
import { sideProjects } from "@/lib/projectsData";
import { location } from "@/lib/siteLinks";

import { organizations } from "@/lib/workData";

export default function Hero({
  statsLayout,
  localSectionLinks,
}: {
  statsLayout?: StatsLayout;
  localSectionLinks?: boolean;
} = {}) {
  // "Now" is the render time: the homepage is static and regenerated daily
  // (`revalidate` in app/page.tsx), so the matrix rolls over within a day.
  const timeline = buildTimeline({
    organizations,
    sideProjects,
    now: new Date(),
    timeZone: location.timeZone,
  });
  const minimal = statsLayout === "inline";
  const Container = minimal ? "section" : HeroInteractions;
  return (
    <Container data-hero aria-label="Introduction" className="home-hero">
      {!minimal && (
        <div aria-hidden className="home-backdrop">
          {["-b3", "-b2", "-b1", ""].map((suffix) => (
            // eslint-disable-next-line @next/next/no-img-element -- decorative CSS-masked backdrop, off the LCP path
            <img
              key={suffix}
              src={`/home/backdrop-kitchen${suffix}.webp`}
              alt=""
              width={900}
              height={1029}
              loading="lazy"
              decoding="async"
            />
          ))}
        </div>
      )}
      <div data-cell="identity" data-badge-cell className="home-cell">
        <Identity />
      </div>
      <Wordmark />
      <div data-cell="lede" className="home-cell">
        <p className="home-statement">{LEDE}</p>
      </div>
      {minimal && <Pinned pins={pins} />}
      <div data-cell="index" className="home-cell">
        <HeroIndex localSectionLinks={localSectionLinks} />
      </div>

      {!minimal && <div data-cell="key" aria-hidden className="home-cell" />}
      <div data-cell="timeline" className="home-cell">
        <Matrix timeline={timeline} />
      </div>
      <Stats timeline={timeline} layout={statsLayout} />
      {!minimal && (
        <>
          <CoffeeInvite />
          <div data-cell="strip" className="home-cell">
            <Strip />
          </div>
        </>
      )}

      {/* Hides the global dock until the visitor is past 85% of this screen. */}
      <DockAway />

      {/* The starter pack badge is off the intro for now (Shashwat,
          2026-12-12); its code stays in components/starter-pack/. To bring
          it back, mount it here, last, so its links follow the hero's in
          tab order: <div className="home-badge"><StarterPackMount
          variant="hang" /></div>. */}
    </Container>
  );
}

function CoffeeInvite() {
  return (
    <a
      className="sponsor-invite"
      href="https://buymeacoffee.com/shashwa7"
      target="_blank"
      rel="noopener noreferrer"
    >
      <span className="coffee-brand" role="img" aria-label="offcod8">
        <svg
          className="cup"
          aria-hidden="true"
          viewBox="0 0 16 16"
          fill="currentColor"
        >
          <path
            d="M4 1h1v2H4zM3 3h1v2H3zM8 0h1v2H8zM7 2h1v2H7zM1 6h11v1h3v1h1v3h-1v1h-4v1h-1v1H3v-1H2v-1H1zm11 2v3h2V8zM0 15h13v1H0z"
            fillRule="evenodd"
          />
          <path fill="white" opacity=".8" d="M3 8h1v3H3z" />
        </svg>
      </span>
      <span>
        <strong>Buy me a coffee</strong>
        <small>
          Help me build more free tools for designers and developers.
        </small>
      </span>
      <svg
        className="send"
        aria-hidden="true"
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M3 13 13 3M4 3h9v9" />
      </svg>
    </a>
  );
}
