import { ArrowUpRight } from "@phosphor-icons/react/ssr";
import CopyEmailButton from "@/components/common/CopyEmailButton";
import { Button } from "@/components/ui/button";
import { contactEmail } from "@/lib/siteLinks";

/**
 * The two ways to reach him, at the foot of the identity cell: the mail link
 * and the copy button, both Button size `default` (36px) at every width. Below 1024px they share one row, half each, directly
 * under his name (a refused copy turns its label into the address, which
 * wraps the pair onto two rows); from 1024px they stack, and from 1280px the
 * starter pack badge hangs in the same cell, kept clear of their right edge
 * (lib/starter-pack/layout.ts). `.hero-ctas` in app/globals.css lays both.
 */
export default function GetInTouch() {
  return (
    // `fit-content` wide from 1024px, so its right edge is the wider button's, which the badge measures.
    <div data-badge-clear className="hero-ctas">
      <Button asChild>
        <a href={`mailto:${contactEmail}`}>
          Get in touch
          <ArrowUpRight aria-hidden />
        </a>
      </Button>
      <CopyEmailButton size="default" addressFromDesktop />
    </div>
  );
}
