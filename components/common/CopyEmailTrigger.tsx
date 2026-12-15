"use client";

import { useEffect, useRef, useState, type ComponentProps } from "react";
import { Check, Copy } from "@phosphor-icons/react/ssr";
import IconSwap from "@/components/common/IconSwap";
import { copyAnnouncement } from "@/lib/homepage/content";
import { COPY_HOLD_MS } from "@/lib/motion/copy";
import { contactEmail } from "@/lib/siteLinks";

/** How long the status region stays empty before the message, so a repeat is announced again. */
const ANNOUNCE_DELAY_MS = 50;

/**
 * CopyEmailButton's behaviour: the `<button>` itself, which the server's
 * `Button asChild` paints through Slot (its class and data attributes arrive
 * as props), and the status region beside it. Kept apart so the Button's
 * variants stay out of the homepage's client JS.
 *
 * On success the copy icon swaps to a tick for COPY_HOLD_MS; either way the
 * polite status region says what happened. Where the clipboard is missing or
 * refuses (plain http, a denied permission, an old Safari) it announces the
 * address instead and keeps the copy icon, so it never claims a copy that did
 * not happen; for sighted visitors the label turns into the address until a
 * later copy works, so they can read it off the button. The accessible name is fixed and includes the
 * visible label (the address, or "Copy email"); the icons are decoration.
 */
export default function CopyEmailTrigger({
  children,
  showAddressOnFailure = true,
  ...slot
}: Omit<ComponentProps<"button">, "onClick" | "type"> & { showAddressOnFailure?: boolean }) {
  const [copied, setCopied] = useState(false);
  const [refused, setRefused] = useState(false);
  const [message, setMessage] = useState("");
  const hold = useRef<ReturnType<typeof setTimeout>>(undefined);
  const say = useRef<ReturnType<typeof setTimeout>>(undefined);
  const gone = useRef(false);

  useEffect(() => {
    gone.current = false;
    return () => {
      gone.current = true;
      clearTimeout(hold.current);
      clearTimeout(say.current);
    };
  }, []);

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
    // Unmounted while the clipboard answered: start no timers.
    if (gone.current) return;
    setMessage("");
    clearTimeout(say.current);
    say.current = setTimeout(() => setMessage(copyAnnouncement(ok, contactEmail)), ANNOUNCE_DELAY_MS);
    clearTimeout(hold.current);
    setRefused(!ok);
    setCopied(ok);
    if (ok) hold.current = setTimeout(() => setCopied(false), COPY_HOLD_MS);
  };

  return (
    <>
      <button {...slot} type="button" onClick={onCopy} aria-label={`Copy email address ${contactEmail}`}>
        {refused && showAddressOnFailure ? <span className="font-mono text-meta">{contactEmail}</span> : children}
        <IconSwap swapped={copied} from={<Copy aria-hidden />} to={<Check aria-hidden />} />
      </button>
      <span role="status" className="sr-only">
        {message}
      </span>
    </>
  );
}
