import { ArrowUpRight } from "@phosphor-icons/react/ssr";
import CopyEmailButton from "@/components/common/CopyEmailButton";
import Hologram from "@/components/home/Hologram";
import { Button } from "@/components/ui/button";
import { contactEmail } from "@/lib/siteLinks";

/**
 * The first screen's top-right cell: the two ways to reach him sit at its top
 * left, the mail link over the copy button. Below 1280px the grainy hologram
 * fills it, and the buttons follow it, positioned, so they paint above it;
 * from 1280px the starter pack badge hangs beside them instead, kept clear of
 * their right edge (lib/starter-pack/layout.ts). Below 1024px a button does
 * not fit the cell, so the hologram itself is the mail link, its words at the
 * bottom left (the copy button waits in Say hi).
 */
export default function GetInTouch() {
  return (
    <>
      <Hologram />
      {/* `w-fit`, so its right edge is the wider button's, which the badge measures. */}
      <div data-badge-clear className="relative flex w-fit flex-col items-start gap-2 max-lg:hidden">
        <Button asChild>
          <a href={`mailto:${contactEmail}`}>
            Get in touch
            <ArrowUpRight aria-hidden />
          </a>
        </Button>
        <CopyEmailButton size="sm" showAddress />
      </div>
      <a href={`mailto:${contactEmail}`} className="home-contact-link lg:hidden">
        Get in touch
        <ArrowUpRight aria-hidden />
      </a>
    </>
  );
}
