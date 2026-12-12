import { ArrowUpRight } from "@phosphor-icons/react/ssr";
import CopyEmailButton from "@/components/common/CopyEmailButton";
import { Button } from "@/components/ui/button";
import { SOCIAL_ICONS } from "@/components/common/socialIcons";
import { contactEmail, socialLinks } from "@/lib/siteLinks";

/**
 * The ways to reach him, at the foot of the identity cell, all Button size
 * `default` (36px) at every width: "Get in touch" (the mail link) alone on
 * the first row; then "Copy email" and the profiles from `socialLinks` as
 * three square `secondary` icon Buttons on the second (Shashwat's pick,
 * 2026-12-12), each named for screen readers by its `name` and opening in a
 * new tab. Below 1024px "Get in touch" spans the column and the copy button
 * takes the room the icons leave (a refused copy turns its label into the
 * address, and the row may wrap); from 1024px both rows are as wide as their
 * contents, and from 1280px the starter pack badge hangs in the same cell,
 * kept clear of the widest one's right edge (lib/starter-pack/layout.ts).
 * `.hero-ctas` and `.hero-cta-row` in app/globals.css lay them out.
 */
export default function GetInTouch() {
  return (
    // `fit-content` wide from 1024px, so its right edge is the widest row's, which the badge measures.
    <div data-badge-clear className="hero-ctas">
      <Button asChild>
        <a href={`mailto:${contactEmail}`}>
          Get in touch
          <ArrowUpRight aria-hidden />
        </a>
      </Button>
      <div className="hero-cta-row">
        <CopyEmailButton size="default" />
        {socialLinks.map(({ name, href }) => {
          const Icon = SOCIAL_ICONS[name];
          return (
            <Button key={name} asChild variant="secondary" size="icon">
              <a href={href} target="_blank" rel="noopener noreferrer" aria-label={name} title={name}>
                <Icon aria-hidden />
              </a>
            </Button>
          );
        })}
      </div>
    </div>
  );
}
