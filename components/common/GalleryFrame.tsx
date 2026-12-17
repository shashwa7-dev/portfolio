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
  compact = false,
  slug,
  title,
  children,
}: {
  enabled?: boolean;
  compact?: boolean;
  slug: string;
  title: string;
  children: ReactNode;
}) {
  if (!enabled) return children;
  const size = compact ? "size-3" : "size-4 sm:size-6";
  const frame = compact
    ? "w-20 shrink-0 overflow-hidden rounded-md"
    : "mb-2 rounded-xl border border-border-strong p-0.5 transition-colors duration-fast hover:border-subtle sm:p-1";
  const corner = compact ? "right-1 bottom-1" : "right-1.5 bottom-1.5 sm:right-3 sm:bottom-3";
  return (
    <span className={`relative block bg-elevated ${frame}`}>
      {children}
      {compact && (
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-[inherit] ring-1 ring-black/15 ring-inset transition-colors duration-fast group-hover:ring-black/30 dark:ring-white/20 dark:group-hover:ring-white/40"
        />
      )}
      <span
        aria-hidden
        className={`pointer-events-none absolute flex -space-x-1 ${corner}`}
      >
        {marks[slug]?.map((mark) => (
          <span
            key={mark}
            className={`rounded-full bg-white bg-cover bg-center ring-1 ring-white/90 shadow-sm ${size}`}
            style={{ backgroundImage: `url(${mark})` }}
          />
        )) ?? (
          <span className={`grid place-items-center rounded-full bg-foreground text-background ring-1 ring-white/90 shadow-sm ${size} ${compact ? "font-sans text-2xs" : "font-dot text-xs sm:text-base"}`}>
            {title[0]}
          </span>
        )}
      </span>
    </span>
  );
}
