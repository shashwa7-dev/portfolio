"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "@phosphor-icons/react/ssr";
import IconSwap from "@/components/common/IconSwap";
import { writeClipboard } from "@/lib/clipboard";
import { COPY_HOLD_MS } from "@/lib/motion/copy";

/** How long the status region stays empty before the message, so a repeat is announced again. */
const ANNOUNCE_DELAY_MS = 50;

/**
 * A code block's Copy, on `CopyEmailTrigger`'s pattern: the copy icon swaps to
 * a tick and the label to "Copied" for COPY_HOLD_MS, and a polite status
 * region says what happened. Where the clipboard is missing or refuses, the
 * label stays "Copy" and the region says so: it never claims a copy that did
 * not happen.
 */
export default function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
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
    const ok = await writeClipboard(text);
    // Unmounted while the clipboard answered: start no timers.
    if (gone.current) return;
    setMessage("");
    clearTimeout(say.current);
    say.current = setTimeout(() => setMessage(ok ? "Code copied" : "Could not copy the code"), ANNOUNCE_DELAY_MS);
    clearTimeout(hold.current);
    setCopied(ok);
    if (ok) hold.current = setTimeout(() => setCopied(false), COPY_HOLD_MS);
  };

  return (
    <>
      <button type="button" onClick={onCopy} className="code-copy">
        <IconSwap swapped={copied} from={<Copy aria-hidden />} to={<Check aria-hidden />} />
        {copied ? "Copied" : "Copy"}
      </button>
      <span role="status" className="sr-only">
        {message}
      </span>
    </>
  );
}
