"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import SiteMusic from "./SiteMusic";
import { usePathname } from "next/navigation";
import {
  EnvelopeSimple,
  FileText,
  GithubLogo,
  House,
  Books,
  PenNib,
  CaretUp,
  XLogo,
} from "@phosphor-icons/react/ssr";
import type { Icon } from "@phosphor-icons/react";
import { useTheme } from "@/app/hooks/useTheme";
import { nextTheme, themeLabel, toggleCowl } from "@/lib/theme";
import { Tooltip, TooltipTrigger, TooltipContent } from "@/components/ui/tooltip";
import { contactEmail, socialLinks } from "@/lib/siteLinks";

/**
 * The site's navigation: a compact dark pill floating at the bottom middle of
 * the screen, at every width, over a soft progressive blur (`.dock-blur`).
 * Styles are in `app/globals.css` under "Dock".
 *
 * Closed, it shows the pages and the theme cowl. On desktop, hovering it or
 * tabbing into it widens it in place to reveal the ways to reach Shashwat. On
 * a phone, where there is no hover, a chevron button raises a card just above the
 * dock that lists them by name.
 *
 * Below 1280px, a page with chapters narrows this same dock to Home, music and an open
 * space on its left, where `MobileChapters` lays the chapter button. It stays
 * mounted across navigation, so the change is a real width transition rather
 * than a swap. The rules key off `.chapter-dock` in `app/globals.css`.
 *
 * Work and Projects are homepage sections, reached by scrolling the homepage
 * and from the footer, so they have no button here. Home replaces the old
 * header's logo.
 */

type Page = { label: string; href: string; icon: Icon; match: (path: string) => boolean };

const PAGES: Page[] = [
  { label: "Home", href: "/", icon: House, match: (p) => p === "/" },
  { label: "Writing", href: "/blogs", icon: PenNib, match: (p) => p.startsWith("/blogs") },
  { label: "Shelf", href: "/shelf", icon: Books, match: (p) => p.startsWith("/shelf") },
  { label: "CV", href: "/cv", icon: FileText, match: (p) => p.startsWith("/cv") },
];

const HOME = PAGES[0];

const twitter = socialLinks.find((s) => s.name === "Twitter")!;
const github = socialLinks.find((s) => s.name === "GitHub")!;

type Reach = { label: string; href: string; icon: Icon; detail: string; external: boolean };

const REACH: Reach[] = [
  { label: "Twitter", href: twitter.href, icon: XLogo, detail: "@offcod8", external: true },
  { label: "GitHub", href: github.href, icon: GithubLogo, detail: "shashwa7-dev", external: true },
  { label: "Email", href: `mailto:${contactEmail}`, icon: EnvelopeSimple, detail: contactEmail, external: false },
];

/** An icon button with a tooltip above it. */
function Tip({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      <TooltipContent side="top" sideOffset={8}>
        {label}
      </TooltipContent>
    </Tooltip>
  );
}

export default function Navbar() {
  const { theme, cycleTheme } = useTheme();
  const upcoming = nextTheme(theme);
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const dockRef = useRef<HTMLDivElement>(null);

  // The drawer closes on Escape, on a tap outside the dock, and on navigation.
  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setDrawerOpen(false);
    const onDown = (e: PointerEvent) => {
      if (!dockRef.current?.contains(e.target as Node)) setDrawerOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [drawerOpen]);
  useEffect(() => setDrawerOpen(false), [pathname]);

  const themeName = `Switch to ${themeLabel(upcoming)}`;

  const pageLink = (page: Page) => {
    const { label, href, icon: I, match } = page;
    const current = match(pathname);
    return (
      <Tip key={label} label={label}>
        <Link
          href={href}
          aria-label={label}
          aria-current={current ? "page" : undefined}
          className={`dock-btn ${page === HOME ? "dock-home" : ""} ${current ? "is-on" : ""}`}
        >
          <I aria-hidden weight={current ? "fill" : "regular"} className="h-5 w-5" />
        </Link>
      </Tip>
    );
  };

  return (
    <>
      <div aria-hidden className={`dock-scrim ${drawerOpen ? "is-open" : ""}`} />
      <div className={`site-navbar dock-wrap ${drawerOpen ? "is-open" : ""}`}>
        {/* Content softens progressively as it scrolls under the pill: stacked
            blur layers, each masked to a slice of the band. */}
        <div aria-hidden className="dock-blur">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <span key={i} />
          ))}
        </div>
        <div
          ref={dockRef}
          className="dock"
          data-expanded={expanded || undefined}
          onPointerOver={(event) => {
            // Keep the player under the pointer when approached directly.
            if (event.pointerType === "mouse" && (event.target as Element).closest(".dock-home, .dock-rest")) {
              setExpanded(true);
            }
          }}
          onPointerLeave={() => setExpanded(false)}
        >
          {/* Phones and touch screens: a card raised just above the dock. */}
          <div id="dock-drawer" className="dock-drawer" inert={!drawerOpen}>
            <ul>
              {REACH.map(({ label, href, icon: I, detail, external }) => (
                <li key={label}>
                  <a
                    href={href}
                    {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    onClick={() => setDrawerOpen(false)}
                    className="dock-row"
                  >
                    <I aria-hidden className="dock-row-icon h-[18px] w-[18px]" />
                    <span className="dock-row-label text-sm">{label}</span>
                    <span className="dock-row-detail ml-auto truncate text-xs">{detail}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <nav aria-label="Site" className="dock-bar">
            {/* Opens on a page with chapters. The button itself is laid over
                this space by MobileChapters. */}
            <span aria-hidden className="dock-chapter-space">
              <span className="dock-sep" />
            </span>

            {pageLink(HOME)}

            <div className="dock-rest">
              <div>
                {PAGES.slice(1).map(pageLink)}

                {/* Hover devices from 768px: revealed in place on hover or keyboard focus. */}
                <div className="dock-more">
                  <div>
                    <span aria-hidden className="dock-sep" />
                    {REACH.map(({ label, href, icon: I, external }) => (
                      <Tip key={label} label={label}>
                        <a
                          href={href}
                          aria-label={label}
                          {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                          className="dock-btn"
                        >
                          <I aria-hidden className="h-5 w-5" />
                        </a>
                      </Tip>
                    ))}
              </div>
            </div>

            <span aria-hidden className="dock-sep" />

            <button
              type="button"
              onClick={() => setDrawerOpen((o) => !o)}
              aria-label={drawerOpen ? "Close links" : "More links"}
              aria-expanded={drawerOpen}
              aria-controls="dock-drawer"
              className="dock-btn dock-toggle"
            >
              <CaretUp aria-hidden weight="bold" className="h-5 w-5" />
            </button>

            <Tip label={themeName}>
              <button
                type="button"
                onClick={cycleTheme}
                aria-label={`Theme: ${themeLabel(theme)}. ${themeName}`}
                className="dock-btn dock-cowl"
              >
                {/* The cowl of the theme the click leads to: white in dark,
                    black in light. Both are rendered and crossfade. */}
                <span aria-hidden className="relative block h-[25px] w-[18px]">
                  {(["black", "white"] as const).map((cowl) => (
                    <Image
                      key={cowl}
                      src={`/theme/cowl-${cowl}.webp`}
                      alt=""
                      width={88}
                      height={128}
                      className={`absolute inset-0 h-[25px] w-auto drop-shadow-[0_1px_2px_rgba(0,0,0,0.25)] transition-[opacity,transform] duration-base ease-out ${
                        toggleCowl(theme) === cowl ? "scale-100 opacity-100" : "scale-90 opacity-0"
                      }`}
                    />
                  ))}
                </span>
              </button>
            </Tip>
              </div>
            </div>
            <SiteMusic onActivate={() => setDrawerOpen(false)} />
          </nav>
        </div>
      </div>
    </>
  );
}
