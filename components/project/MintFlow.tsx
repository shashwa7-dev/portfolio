"use client";

import Image from "next/image";
import { useState } from "react";

const steps = [
  {
    name: "Connect",
    alt: "Claim page with FAQs, followed by options to connect or download Coinbase Wallet.",
    text: "The claim button led to a choice. People who already had Coinbase Wallet could connect immediately. First-time visitors could download it from the same screen.",
  },
  {
    name: "Verify",
    alt: "The verification puzzle before and after completion, with the claim button appearing below it.",
    text: "After the user solved the puzzle, I showed the verification checkmark directly above the claim button. That made the next step visible without a change of screen.",
  },
  {
    name: "Claim",
    alt: "A pending mint with a time estimate, followed by confirmation that the NFT is in the wallet.",
    text: "A successful claim didn’t mean the NFT was in the wallet yet. I showed a time estimate while the transfer was pending, then confirmed delivery with the artwork.",
  },
];

export default function MintFlow() {
  const [active, setActive] = useState(0);
  const step = steps[active];

  return (
    <figure className="space-y-2 pt-2">
      {/* The original artwork contains three pairs of screens, equally spaced. */}
      <a
        href="/projects/coinbase-polygon/mobile-flow.webp"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Open all six mobile screens at full size"
        className="relative block overflow-hidden rounded-xl bg-[#204be3]"
      >
        <span
          className="relative mx-auto block aspect-[330/520] max-w-72 overflow-hidden sm:aspect-[1400/789] sm:max-w-none"
          style={{ "--pair": `${(1 - active) * 31.8}%` } as React.CSSProperties}
        >
          <Image
            data-verification={active === 1 || undefined}
            src="/projects/coinbase-polygon/mobile-flow.webp"
            alt={step.alt}
            width={1400}
            height={789}
            unoptimized
            className="absolute top-1/2 left-1/2 h-auto w-[312%] max-w-none -translate-x-1/2 -translate-y-1/2 sm:w-full max-sm:data-verification:-translate-y-[34%] max-sm:data-verification:mask-[linear-gradient(transparent,black_5%_63%,transparent_73%)] max-sm:translate-x-[calc(var(--pair)-50%)]"
          />
          <span
            aria-hidden
            className="absolute inset-y-0 left-[34%] hidden w-[32%] shadow-[0_0_0_100vw_rgb(0_0_0/0.45)] motion-safe:transition-[left] sm:block"
            style={{ left: "calc(34% - var(--pair))" }}
          />
        </span>
      </a>
      <figcaption className="space-y-after-heading">
        <div role="group" aria-label="Minting steps" className="flex rounded-lg bg-muted p-1">
          {steps.map(({ name }, i) => (
            <button
              key={name}
              type="button"
              aria-pressed={i === active}
              onClick={() => setActive(i)}
              className="min-h-9 flex-1 rounded-md text-sm text-muted-foreground aria-pressed:bg-background aria-pressed:text-foreground aria-pressed:shadow-sm"
            >
              {name}
            </button>
          ))}
        </div>
        <p aria-live="polite" className="text-reading text-muted-foreground">{step.text}</p>
      </figcaption>
    </figure>
  );
}
