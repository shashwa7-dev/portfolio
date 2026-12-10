import Link from "next/link";
import { ArrowUp } from "@phosphor-icons/react/ssr";
import IstClock from "@/components/common/IstClock";
import { LEDE, ROLE } from "@/lib/homepage/content";
import { LICENSE_URL, contactEmail, footerExtras, footerSite, socialLinks } from "@/lib/siteLinks";

/** The homepage rows' underline (RowLink.tsx): drawn in on hover or focus, on
 *  the label's span so the global `a { transition }` rule cannot flatten it. */
const UNDERLINE =
  "bg-[linear-gradient(currentColor,currentColor)] bg-size-[0%_1px] bg-bottom-left bg-no-repeat pb-px transition-[background-size] duration-base ease-out group-hover:bg-size-[100%_1px] group-focus-visible:bg-size-[100%_1px]";

const VALUE = "font-mono text-meta text-subtle";

/** One footer column: a mono label naming a list of links. */
function Column({ id, label, children }: { id: string; label: string; children: React.ReactNode }) {
  return (
    <nav aria-labelledby={`footer-${id}`} data-cell={id} className="site-footer-cell">
      <p id={`footer-${id}`} className="site-footer-label">
        {label}
      </p>
      <ul className="flex w-full flex-col gap-(--s-1)">{children}</ul>
    </nav>
  );
}

/**
 * The site footer, on every route (rendered once from app/layout.tsx). From
 * 1024px it is four cells on the homepage grid's lines (identity, Site,
 * Elsewhere, Extras), hairlines between them and a rule on top, then a bar
 * with the copyright, the licence and the way back up. Every link comes from
 * lib/siteLinks.ts. A server component: the clock is the only client island.
 */
export default function Footer() {
  return (
    <footer className="site-footer">
      <div data-cell="identity" className="site-footer-cell">
        <p className="site-footer-lockup">
          offcod8<span className="text-signal">.</span>{" "}
          <span className="font-normal italic tracking-normal text-muted-foreground">/ creatives</span>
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
            <Link href={l.href} className="group site-footer-link">
              <span className={UNDERLINE}>{l.label}</span>
            </Link>
          </li>
        ))}
      </Column>

      <Column id="elsewhere" label="Elsewhere">
        {socialLinks.map((s) => (
          <li key={s.name}>
            <a href={s.href} target="_blank" rel="noopener noreferrer" className="group site-footer-link">
              <span className={UNDERLINE}>{s.label}</span>
              <span className={VALUE}>{s.handle}</span>
            </a>
          </li>
        ))}
        <li>
          <a href={`mailto:${contactEmail}`} className="group site-footer-link">
            <span className={UNDERLINE}>Email</span>
            <span className={VALUE}>{contactEmail}</span>
          </a>
        </li>
      </Column>

      <Column id="extras" label="Extras">
        {footerExtras.map((l) => {
          const inner = (
            <>
              <span className={UNDERLINE}>{l.label}</span>
              {l.value && <span className={VALUE}>{l.value}</span>}
            </>
          );
          // A static file, not a route: a plain anchor, so no client navigation is attempted.
          return (
            <li key={l.href}>
              {l.href.startsWith("/.well-known/") ? (
                <a href={l.href} className="group site-footer-link">
                  {inner}
                </a>
              ) : (
                <Link href={l.href} className="group site-footer-link">
                  {inner}
                </Link>
              )}
            </li>
          );
        })}
      </Column>

      <div className="site-footer-bar pb-28">
        <p className="flex flex-wrap items-center gap-x-(--s-2)">
          <span>&copy; {new Date().getFullYear()} Shashwat Tripathi</span>
          <a href={LICENSE_URL} target="_blank" rel="noopener noreferrer" className="hover:text-foreground">
            MIT License
          </a>
        </p>
        <a href="#top" className="group inline-flex items-center gap-1.5 text-muted-foreground hover:text-foreground">
          Back to top
          <ArrowUp
            aria-hidden="true"
            className="size-3.5 transition-transform duration-base ease-out group-hover:-translate-y-0.5"
          />
        </a>
      </div>
    </footer>
  );
}
