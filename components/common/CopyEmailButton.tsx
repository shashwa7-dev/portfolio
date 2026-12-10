"use client";

import { useEffect, useRef, useState, type ComponentProps } from "react";
import { Check, Copy } from "@phosphor-icons/react/ssr";
import IconSwap from "@/components/common/IconSwap";
import { Button } from "@/components/ui/button";
import { copyAnnouncement } from "@/lib/homepage/content";
import { COPY_HOLD_MS } from "@/lib/motionVariants";
import { contactEmail } from "@/lib/siteLinks";

/** The Button sizes a copy button comes in: `sm` now, `xl` once the Button has it. */
type CopySize = Extract<NonNullable<ComponentProps<typeof Button>["size"]>, "sm" | "xl">;

/** How long the status region stays empty before the message, so a repeat is announced again. */
const ANNOUNCE_DELAY_MS = 50;

/**
 * Copies the contact address. On success the copy icon swaps to a tick for
 * COPY_HOLD_MS; either way a polite status region says what happened. Where
 * the clipboard is missing or refuses (plain http, a denied permission, an
 * old Safari) it announces the address instead and keeps the copy icon, so
 * it never claims a copy that did not happen.
 *
 * The accessible name is fixed and includes the visible label (the address,
 * or "Copy email"); the icons are decoration.
 */
export default function CopyEmailButton({ size, showAddress = false }: { size: CopySize; showAddress?: boolean }) {
  const [copied, setCopied] = useState(false);
  const [message, setMessage] = useState("");
  const hold = useRef<ReturnType<typeof setTimeout>>(undefined);
  const say = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(
    () => () => {
      clearTimeout(hold.current);
      clearTimeout(say.current);
    },
    [],
  );

  const onCopy = async () => {
    let ok = false;
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(contactEmail);
        ok = true;
      }
    } catch {
      /* Refused: announced below, no tick. */
    }
    setMessage("");
    clearTimeout(say.current);
    say.current = setTimeout(() => setMessage(copyAnnouncement(ok, contactEmail)), ANNOUNCE_DELAY_MS);
    clearTimeout(hold.current);
    setCopied(ok);
    if (ok) hold.current = setTimeout(() => setCopied(false), COPY_HOLD_MS);
  };

  return (
    <>
      <Button type="button" variant="secondary" size={size} onClick={onCopy} aria-label={`Copy email address ${contactEmail}`}>
        {showAddress ? <span className="font-mono text-meta">{contactEmail}</span> : "Copy email"}
        <IconSwap swapped={copied} from={<Copy aria-hidden />} to={<Check aria-hidden />} />
      </Button>
      <span role="status" className="sr-only">
        {message}
      </span>
    </>
  );
}
