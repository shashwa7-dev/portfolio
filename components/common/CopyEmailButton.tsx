import type { ComponentProps } from "react";
import CopyEmailTrigger from "@/components/common/CopyEmailTrigger";
import { Button } from "@/components/ui/button";
import { contactEmail } from "@/lib/siteLinks";

/** The Button sizes a copy button comes in: `sm` now, `xl` once the Button has it. */
type CopySize = Extract<NonNullable<ComponentProps<typeof Button>["size"]>, "sm" | "xl">;

/**
 * Copies the contact address: a secondary tactile Button whose label is the
 * address (mono) or "Copy email", with a copy icon that turns to a tick, and
 * a polite status region (CopyEmailTrigger has the behaviour). A server
 * component: the Button shell renders here and Slot hands its class and data
 * attributes to the client trigger, so the Button's variants never ship to
 * the browser.
 */
export default function CopyEmailButton({ size, showAddress = false }: { size: CopySize; showAddress?: boolean }) {
  return (
    <Button asChild variant="secondary" size={size}>
      <CopyEmailTrigger>
        {showAddress ? <span className="font-mono text-meta">{contactEmail}</span> : "Copy email"}
      </CopyEmailTrigger>
    </Button>
  );
}
