import type { ComponentProps } from "react";
import CopyEmailTrigger from "@/components/common/CopyEmailTrigger";
import { Button } from "@/components/ui/button";

/** The Button sizes a copy button comes in: `sm`, `default` (the hero pair) and `xl`. */
type CopySize = Extract<NonNullable<ComponentProps<typeof Button>["size"]>, "sm" | "default" | "xl">;

/**
 * Copies the contact address: a secondary tactile Button labelled "Copy
 * email", with a copy icon that turns to a tick, and a polite status region
 * (CopyEmailTrigger has the behaviour; a refused copy turns the label into
 * the address). A server
 * component: the Button shell renders here and Slot hands its class and data
 * attributes to the client trigger, so the Button's variants never ship to
 * the browser.
 */
export default function CopyEmailButton({
  size,
  className,
}: {
  size: CopySize;
  /** Layout only, such as `w-full`; never a height (CLAUDE.md, verify C26 and C27). */
  className?: string;
}) {
  return (
    <Button asChild variant="secondary" size={size} className={className}>
      <CopyEmailTrigger>
        Copy email
      </CopyEmailTrigger>
    </Button>
  );
}
