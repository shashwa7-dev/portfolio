import { ArrowUpRight } from "@phosphor-icons/react/ssr";
import CopyEmailButton from "@/components/common/CopyEmailButton";
import CopyEmailTrigger from "@/components/common/CopyEmailTrigger";
import { SOCIAL_ICONS } from "@/components/common/socialIcons";
import HomeSection from "@/components/home/HomeSection";
import { Button } from "@/components/ui/button";
import { contactEmail, socialLinks } from "@/lib/siteLinks";

/**
 * The page's last section: the address as its count, the two ways to write
 * (mail and copy, both `xl`), then the profiles from `socialLinks`. Still no
 * headline: the scrolling "LET'S BUILD" sign, the graffiti hand and the 9x9
 * panel stay gone (CLAUDE.md).
 *
 * The layout follows the content cell (a size container), not the screen.
 * Wide (from 30rem, every desktop cell): the buttons side by side, then one
 * card per profile (`card-tactile` in app/globals.css: the buttons' surface,
 * a 1px press), the mark top-left, an arrow top-right that nudges up and
 * right on hover, the name and the handle at the bottom. Narrow (the phone
 * column): the buttons full width and stacked, then one grouped card
 * (`.say-hi-links`) with a row per profile: mark, name over handle, arrow.
 * Each card or row is one link either way.
 */
export default function SayHi({ compact }: { compact?: boolean } = {}) {
  return (
    <HomeSection id="contact" title="Say hi" count={compact ? undefined : contactEmail}>
      <div className="flex flex-col gap-(--s-3) @min-[30rem]:gap-(--s-4)">
        {compact ? (
          <div className="contact-actions">
            <a href={`mailto:${contactEmail}`} className="home-link">
              <span className="home-link-label">{contactEmail}</span>
            </a>
            <Button asChild variant="secondary" size="icon" className="contact-copy">
              <CopyEmailTrigger showAddressOnFailure={false} />
            </Button>
          </div>
        ) : (
          <div className="grid gap-(--s-1) @min-[30rem]:flex @min-[30rem]:flex-wrap @min-[30rem]:gap-3">
            <Button asChild size="xl" className="w-full @min-[30rem]:w-auto">
              <a href={`mailto:${contactEmail}`}>Email me</a>
            </Button>
            <CopyEmailButton size="xl" className="w-full @min-[30rem]:w-auto" />
          </div>
        )}
        <ul className="say-hi-links grid grid-cols-1 @min-[30rem]:grid-cols-3 @min-[30rem]:gap-3">
          {socialLinks.map(({ name, label, handle, href }) => {
            const Icon = SOCIAL_ICONS[name];
            return (
              <li key={name} className="grid">
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={compact ? `${label} ${handle}` : undefined}
                  className="card-tactile grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-(--s-2) @min-[30rem]:grid-cols-[1fr_auto] @min-[30rem]:grid-rows-[auto_1fr_auto_auto] @min-[30rem]:items-stretch @min-[30rem]:gap-x-0"
                >
                  <Icon aria-hidden className="size-6 @min-[30rem]:size-7" />
                  <ArrowUpRight
                    aria-hidden
                    className="card-tactile-arrow col-start-3 row-start-1 size-5.5 text-muted-foreground @min-[30rem]:col-start-2 @min-[30rem]:size-7"
                  />
                  {compact ? (
                    <span className="text-body font-medium">{handle}</span>
                  ) : (
                    <span className="col-start-2 row-start-1 min-w-0 @min-[30rem]:contents">
                      <span className="block text-body font-medium @min-[30rem]:col-span-full @min-[30rem]:row-start-3 @min-[30rem]:text-row">
                        {label}
                      </span>
                      <span className="mt-(--phone-tight) block font-mono text-meta text-muted-foreground @min-[30rem]:col-span-full @min-[30rem]:row-start-4 @min-[30rem]:mt-1">
                        {handle}
                      </span>
                    </span>
                  )}
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </HomeSection>
  );
}
