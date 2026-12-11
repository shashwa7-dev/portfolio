import type { ComponentProps } from "react";
import CopyEmailTrigger from "@/components/common/CopyEmailTrigger";
import { Button } from "@/components/ui/button";
import { contactEmail } from "@/lib/siteLinks";

/** The Button sizes a copy button comes in: `sm`, `default` (the hero pair) and `xl`. */
type CopySize = Extract<NonNullable<ComponentProps<typeof Button>["size"]>, "sm" | "default" | "xl">;

/**
 * Copies the contact address: a secondary tactile Button whose label is the
 * address (mono) or "Copy email" (`addressFromDesktop`: the address from
 * 1024px, "Copy email" below), with a copy icon that turns to a tick, and a polite status region (CopyEmailTrigger has the behaviour). A server
 * component: the Button shell renders here and Slot hands its class and data
 * attributes to the client trigger, so the Button's variants never ship to
 * the browser.
 */
export default function CopyEmailButton({
  size,
  addressFromDesktop = false,
  className,
}: {
  size: CopySize;
  /** Label it with the address from 1024px and "Copy email" below it (both rendered, CSS shows one). */
  addressFromDesktop?: boolean;
  /** Layout only, such as `w-full`; never a height (CLAUDE.md, verify C26 and C27). */
  className?: string;
}) {
  return (
    <Button asChild variant="secondary" size={size} className={className}>
      <CopyEmailTrigger>
        {addressFromDesktop ? (
          // Both labels are rendered and CSS shows one, so no client JS decides: the address from 1024px, "Copy email" below it.
          <>
            <span className="font-mono text-meta max-lg:hidden">{contactEmail}</span>
            <span className="lg:hidden">Copy email</span>
          </>
        ) : (
          "Copy email"
        )}
      </CopyEmailTrigger>
    </Button>
  );
}
