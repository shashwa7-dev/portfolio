import type { ReactNode } from "react";

const playAI = "/clients/client_playai.jpg";
const polygon = "/home/logos/polygon.webp";
const marks: Partial<Record<string, string[]>> = {
  sloosh: ["/home/logos/sloosh.webp"],
  "coinbase-polygon-nft": ["/home/logos/coinbase.webp", polygon],
  "polygon-copilot": [polygon],
  "playai-hub": [playAI],
  madrims: [playAI],
  "playai-network": [playAI],
  "node-explorer": [playAI],
  "agent-experience": [playAI],
  "nft-wrapped": ["/images/dehidden_logo.jpeg"],
  "dehidden-quest": ["/images/dehidden_logo.jpeg"],
  swoopy: ["/home/logos/swoopy.webp"],
  santul: ["/home/logos/santul.webp"],
};

export default function GalleryFrame({
  enabled,
  slug,
  title,
  children,
}: {
  enabled?: boolean;
  slug: string;
  title: string;
  children: ReactNode;
}) {
  if (!enabled) return children;
  return (
    <span className="relative mb-2 block rounded-xl border border-border-strong bg-elevated p-0.5 transition-colors duration-fast hover:border-subtle sm:p-1">
      {children}
      <span
        aria-hidden
        className="pointer-events-none absolute right-1.5 bottom-1.5 flex -space-x-1 sm:right-3 sm:bottom-3"
      >
        {marks[slug]?.map((mark) => (
          <span
            key={mark}
            className="size-4 rounded-full bg-white bg-cover bg-center ring-1 ring-white/90 shadow-sm sm:size-6"
            style={{ backgroundImage: `url(${mark})` }}
          />
        )) ?? (
          <span className="grid size-4 place-items-center rounded-full bg-foreground font-dot text-xs text-background ring-1 ring-white/90 shadow-sm sm:size-6 sm:text-base">
            {title[0]}
          </span>
        )}
      </span>
    </span>
  );
}
