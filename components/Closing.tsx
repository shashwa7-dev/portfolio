import Container from "@/components/layout/Container";
import CardNudge from "@/components/CardNudge";
import { Button } from "@/components/ui/button";
import { SOCIAL_ICONS } from "@/components/common/socialIcons";
import { socialLinks, contactEmail } from "@/lib/siteLinks";

/**
 * The page's last word: one line, the address, the three profiles. No section
 * label: it closes the page rather than opening a section. The visitor-card
 * nudge stays beside the address, where someone who scrolled this far finds it.
 *
 * It has no headline: the scrolling dot-matrix "LET'S BUILD" sign
 * (DotMarquee) was removed on 2026-12-07, after the graffiti hand and a 9x9
 * panel before it. Do not bring any of them back.
 */
export default function Closing() {
  return (
    <section id="contact">
      <Container width="reading" className="pt-9 pb-4 md:pt-11">
        <div>
        <div className="flex flex-wrap items-center gap-3">
          {/* select-text: the address must stay copyable for anyone with no
              mail client set up (the Button is select-none by default). */}
          <Button asChild className="select-text">
            <a href={`mailto:${contactEmail}`}>{contactEmail}</a>
          </Button>
          <CardNudge />
        </div>
        <ul className="mt-6 flex gap-5 text-sm text-muted-foreground">
          {socialLinks.map(({ name, href }) => {
            const Icon = SOCIAL_ICONS[name];
            return (
              <li key={name}>
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-2 transition-colors duration-fast ease-out hover:text-foreground"
                >
                  {/* Drawn like the footer's Connect list. */}
                  <Icon
                    aria-hidden
                    className="h-3.5 w-3.5 shrink-0 text-subtle transition-colors duration-fast ease-out group-hover:text-foreground"
                  />
                  {name}
                </a>
              </li>
            );
          })}
        </ul>
        </div>
      </Container>
    </section>
  );
}
