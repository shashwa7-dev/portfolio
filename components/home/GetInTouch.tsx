import { ArrowUpRight } from "@phosphor-icons/react/ssr";
import CopyEmailButton from "@/components/common/CopyEmailButton";
import Hologram from "@/components/home/Hologram";
import { Button } from "@/components/ui/button";
import { contactEmail } from "@/lib/siteLinks";

/**
 * The first screen's top-right cell: the grainy hologram fills it, and the
 * two ways to reach him sit on it at the top left, the mail link over the
 * copy button. The buttons follow the hologram, positioned, so they paint
 * above it.
 */
export default function GetInTouch() {
  return (
    <>
      <Hologram />
      <div className="relative flex flex-col items-start gap-2">
        <Button asChild>
          <a href={`mailto:${contactEmail}`}>
            Get in touch
            <ArrowUpRight aria-hidden />
          </a>
        </Button>
        <CopyEmailButton size="sm" showAddress />
      </div>
    </>
  );
}
