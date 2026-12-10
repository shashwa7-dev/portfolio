import { ArrowUpRight } from "@phosphor-icons/react/ssr";
import CopyEmailButton from "@/components/common/CopyEmailButton";
import { SOCIAL_ICONS } from "@/components/common/socialIcons";
import HomeSection from "@/components/home/HomeSection";
import { Button } from "@/components/ui/button";
import { contactEmail, socialLinks } from "@/lib/siteLinks";

/**
 * The page's last section: the address as its count, the two ways to write
 * (mail and copy, both `xl`), then one card per profile from `socialLinks`.
 * Still no headline: the scrolling "LET'S BUILD" sign, the graffiti hand and
 * the 9x9 panel stay gone (CLAUDE.md).
 *
 * Each card is one link (`card-tactile` in app/globals.css: the buttons'
 * surface, a 1px press): the mark top-left, an arrow top-right that nudges
 * up and right on hover, then the name and the handle at the bottom.
 */
export default function SayHi() {
  return (
    <HomeSection id="contact" title="Say hi" count={contactEmail}>
      <div className="flex flex-col gap-(--s-4)">
        <div className="flex flex-wrap gap-3">
          <Button asChild size="xl">
            <a href={`mailto:${contactEmail}`}>Email me</a>
          </Button>
          <CopyEmailButton size="xl" />
        </div>
        <ul className="grid grid-cols-1 gap-3 min-[900px]:grid-cols-3">
          {socialLinks.map(({ name, label, handle, href }) => {
            const Icon = SOCIAL_ICONS[name];
            return (
              <li key={name} className="grid">
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="card-tactile grid grid-cols-[1fr_auto] grid-rows-[auto_1fr_auto_auto]"
                >
                  <Icon aria-hidden className="size-7" />
                  <ArrowUpRight aria-hidden className="card-tactile-arrow col-start-2 row-start-1 size-7 text-muted-foreground" />
                  <span className="col-span-full row-start-3 text-row font-medium">{label}</span>
                  <span className="col-span-full row-start-4 mt-1 font-mono text-meta text-muted-foreground">{handle}</span>
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </HomeSection>
  );
}
