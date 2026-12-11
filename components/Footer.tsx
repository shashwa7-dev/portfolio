import Link from "next/link";
import { ArrowUp } from "@phosphor-icons/react/ssr";
import IstClock from "@/components/common/IstClock";
import { LEDE, ROLE } from "@/lib/homepage/content";
import { LICENSE_URL, contactEmail, footerExtras, footerSite, socialLinks } from "@/lib/siteLinks";

const VALUE = "font-mono text-meta text-subtle";

/**
 * One footer column: a mono label naming a list of links. A named group, not a
 * `<nav>`: the footer is already the contentinfo landmark and the dock is the
 * site's navigation landmark (`<nav aria-label="Site">`, Navbar.tsx), so three
 * more navs here only repeated its name and padded the landmark list.
 */
function Column({
  id,
  label,
  inline = false,
  children,
}: {
  id: string;
  label: string;
  /** Below 1024px, lays the links out in a wrapping line instead of a column. */
  inline?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div role="group" aria-labelledby={`footer-${id}`} data-cell={id} className="site-footer-cell">
      <p id={`footer-${id}`} className="site-footer-label">
        {label}
      </p>
      {/* Below 1024px each link is 36px tall, so the rows need no gap. */}
      <ul
        className={`flex w-full flex-col lg:gap-(--s-1) ${inline ? "max-lg:flex-row max-lg:flex-wrap max-lg:gap-x-(--s-3)" : ""}`}
      >
        {children}
      </ul>
    </div>
  );
}

/**
 * The site footer, on every route (rendered once from app/layout.tsx). From
 * 1024px it is four cells on the homepage grid's lines (identity, Site,
 * Elsewhere, Extras), hairlines between them and a rule on top, then a bar
 * with the copyright, the licence and the way back up. Below 1024px the
 * phone column: identity across, Site | Elsewhere side by side, Extras in one
 * wrapping line, the bar, and only the top rule ("Site footer" in
 * app/globals.css). Every link comes from lib/siteLinks.ts. A server
 * component: the clock is the only client island.
 */
export default function Footer() {
  return (
    <footer className="site-footer">
      <div data-cell="identity" className="site-footer-cell">
        <p className="site-footer-lockup">
          offcod8<span className="text-signal">.</span>{" "}
          {/* 300 only at 28px and up (spec "Type"): below 1024px it is smaller. */}
          <span className="font-normal italic tracking-normal text-muted-foreground lg:font-light">/ creatives</span>
        </p>
        <div className="mt-(--s-1) max-w-[34ch] text-ui text-pretty text-muted-foreground">
          <p>{ROLE}.</p>
          <p>{LEDE}</p>
        </div>
        <p className="mt-auto pt-(--s-2) font-mono text-meta text-muted-foreground">
          <IstClock /> <span aria-hidden>·</span>{" "}
          <span className="text-signal">
            <span aria-hidden>●</span> Open to work
          </span>
        </p>
      </div>

      <Column id="site" label="Site">
        {footerSite.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="home-link site-footer-link">
              <span className="home-link-label">{l.label}</span>
            </Link>
          </li>
        ))}
      </Column>

      <Column id="elsewhere" label="Elsewhere">
        {socialLinks.map((s) => (
          <li key={s.name}>
            <a href={s.href} target="_blank" rel="noopener noreferrer" className="home-link site-footer-link">
              <span className="home-link-label">{s.label}</span>
              <span className={VALUE}>{s.handle}</span>
            </a>
          </li>
        ))}
        <li>
          <a href={`mailto:${contactEmail}`} className="home-link site-footer-link">
            <span className="home-link-label">Email</span>
            <span className={VALUE}>{contactEmail}</span>
          </a>
        </li>
      </Column>

      <Column id="extras" label="Extras" inline>
        {footerExtras.map((l) => {
          const inner = (
            <>
              <span className="home-link-label">{l.label}</span>
              {l.value && <span className={VALUE}>{l.value}</span>}
            </>
          );
          // A static file, not a route: a plain anchor, so no client navigation is attempted.
          return (
            <li key={l.href}>
              {l.href.startsWith("/.well-known/") ? (
                <a href={l.href} className="home-link site-footer-link">
                  {inner}
                </a>
              ) : (
                <Link href={l.href} className="home-link site-footer-link">
                  {inner}
                </Link>
              )}
            </li>
          );
        })}
      </Column>

      {/* Under 768px the homepage's chat bubble (ChatBot.tsx: 56px, its
          ring 4px, 4.5rem up) sits over the bar's right end, so there the
          bar clears it as well: 8.75rem, an 8px gap above the ring. Keyed
          on the page's server-rendered marker (app/page.tsx), not the
          bubble, which mounts after load. */}
      <div className="site-footer-bar pb-28 max-md:[body:has([data-chat-home])_&]:pb-35">
        <p className="flex flex-wrap items-center gap-x-(--s-2)">
          <span>&copy; {new Date().getFullYear()} Shashwat Tripathi</span>
          <a href={LICENSE_URL} target="_blank" rel="noopener noreferrer" className="home-link hover:text-foreground">
            <span className="home-link-label">MIT License</span>
          </a>
        </p>
        <a
          href="#top"
          className="home-link group inline-flex items-center gap-(--s-1) text-muted-foreground hover:text-foreground lg:gap-1.5"
        >
          <span className="home-link-label">Back to top</span>
          <ArrowUp
            aria-hidden="true"
            className="size-3.5 transition-transform duration-base ease-out group-hover:-translate-y-0.5"
          />
        </a>
      </div>
    </footer>
  );
}
