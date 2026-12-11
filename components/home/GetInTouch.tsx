import { ArrowUpRight } from "@phosphor-icons/react/ssr";
import CopyEmailButton from "@/components/common/CopyEmailButton";
import { Button } from "@/components/ui/button";
import { contactEmail } from "@/lib/siteLinks";

/**
 * The two ways to reach him, at the foot of the identity cell: the mail link
 * over the copy button. From 1280px the starter pack badge hangs in the same
 * cell, kept clear of their right edge (lib/starter-pack/layout.ts). Shown at
 * every width for now; the phone pair is laid in the plan's Task 7.
 */
export default function GetInTouch() {
  return (
    // `w-fit`, so its right edge is the wider button's, which the badge measures.
    <div data-badge-clear className="flex w-fit flex-col items-start gap-2">
      <Button asChild>
        <a href={`mailto:${contactEmail}`}>
          Get in touch
          <ArrowUpRight aria-hidden />
        </a>
      </Button>
      <CopyEmailButton size="sm" showAddress />
    </div>
  );
}
