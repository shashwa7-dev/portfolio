import Container from "@/components/layout/Container";
import Link from "next/link";
import { ArrowUp } from "@phosphor-icons/react/ssr";
import IstClock from "@/components/common/IstClock";
import { SOCIAL_ICONS } from "@/components/common/socialIcons";
import { LEDE, ROLE } from "@/lib/homepage/content";
import { LICENSE_URL, contactEmail, footerExtras, footerSite, socialLinks } from "@/lib/siteLinks";

const VALUE = "font-mono text-xs text-subtle";

/**
 * One footer column: a mono label naming a list of links. A named group, not a
 * `<nav>`: the footer is already the contentinfo landmark and the dock is the
 * site's navigation landmark (`<nav aria-label="Site">`, Navbar.tsx), so three
 * more navs here only repeated its name and padded the landmark list.
 */
function Column({
  id,
  label,
  children,
}: {
  id: string;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div role="group" aria-labelledby={`footer-${id}`} data-cell={id} className="site-footer-cell">
      <p id={`footer-${id}`} className="sr-only">{label}</p>
      <ul className="flex flex-wrap gap-x-4">
        {children}
      </ul>
    </div>
  );
}

export default function Footer() {
  return (
    <Container as="footer" className="site-footer">
      <div data-cell="identity" className="mb-entry">
        <p className="text-lg font-semibold tracking-wordmark">
          offcod8<span className="text-signal">.</span>{" "}
          <span className="font-normal italic tracking-normal text-muted-foreground">/ creatives</span>
        </p>
        <div className="mt-caption text-base text-pretty text-muted-foreground">
          <p>{ROLE}.</p>
          <p>{LEDE}</p>
        </div>
        <p className="mt-2 font-mono text-xs text-muted-foreground">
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
        {socialLinks.map(({ name, label, href, handle }) => {
          const Icon = SOCIAL_ICONS[name];
          return (
            <li key={name}>
              <a href={href} target="_blank" rel="noopener noreferrer" className="home-link site-footer-link">
                <Icon aria-hidden className="size-4 shrink-0" />
                <span className="sr-only">{label} </span>
                <span className="home-link-label">{handle}</span>
              </a>
            </li>
          );
        })}
        <li>
          <a href={`mailto:${contactEmail}`} className="home-link site-footer-link">
            <span className="home-link-label">Email</span>
            <span className={VALUE}>{contactEmail}</span>
          </a>
        </li>
      </Column>

      <Column id="extras" label="Extras">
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
      <div className="site-footer-bar flex flex-wrap items-center justify-between gap-2 pt-2 pb-28 font-mono text-xs text-subtle max-md:[body:has([data-chat-home])_&]:pb-35">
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
    </Container>
  );
}
