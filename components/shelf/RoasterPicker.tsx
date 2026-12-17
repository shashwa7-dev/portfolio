"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import ShelfRow, { ShelfLink } from "@/components/shelf/ShelfRow";
import { cn } from "@/lib/utils";
import { roasters, roasterInitials, type Roaster } from "@/lib/coffee";

export default function RoasterPicker() {
  const [active, setActive] = useState(roasters[0].slug);
  const current = roasters.find((r) => r.slug === active) ?? roasters[0];
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  /**
   * The tab roles promise keyboard behaviour that has to be supplied by hand:
   * one stop in the tab order for the whole set, arrows to move between them,
   * Home/End to jump. Without this a screen reader announces "tab 1 of 4" and
   * then the arrow keys do nothing, which is worse than plain buttons.
   */
  const onKeyDown = (e: React.KeyboardEvent, i: number) => {
    const delta =
      e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    let next = -1;
    if (delta) next = (i + delta + roasters.length) % roasters.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = roasters.length - 1;
    if (next < 0) return;
    e.preventDefault();
    setActive(roasters[next].slug);
    tabRefs.current[next]?.focus();
  };

  return (
    <>
      <div role="tablist" aria-label="Roasters" className="mt-paragraph flex flex-wrap gap-x-5 text-sm">
        {roasters.map((r, i) => {
          const selected = r.slug === active;
          return (
            <button
              key={r.slug}
              id={`roaster-tab-${r.slug}`}
              ref={(el) => {
                tabRefs.current[i] = el;
              }}
              role="tab"
              aria-selected={selected}
              aria-controls="roaster-panel"
              tabIndex={selected ? 0 : -1}
              onKeyDown={(e) => onKeyDown(e, i)}
              onClick={() => setActive(r.slug)}
              className={cn(
                "min-h-9 border-b transition-colors duration-fast ease-out pointer-coarse:min-h-11",
                selected ? "border-foreground text-foreground" : "border-transparent text-muted-foreground hover:text-foreground"
              )}
            >
              {r.name}
            </button>
          );
        })}
      </div>

      <div id="roaster-panel" role="tabpanel" aria-labelledby={`roaster-tab-${current.slug}`} className="mt-after-heading">
        {current.beans.map((bean) => (
          <ShelfRow
            key={bean.name}
            picture={<Bag roaster={current} />}
            name={bean.name}
            sub={[bean.roast, bean.origin].filter(Boolean).join(" · ")}
            fact={bean.rating ? <Rating value={bean.rating} /> : "not yet"}
          >
            <p>{bean.note}</p>
            {bean.link && <ShelfLink href={bean.link.href}>{bean.link.label}</ShelfLink>}
          </ShelfRow>
        ))}
      </div>
    </>
  );
}

/**
 * The roaster's bag. The logos are dark marks on nothing, so they are turned
 * white and printed straight on the black bag, with no label behind them. The
 * bag stays black in both themes, so the print stays white in both.
 */
function Bag({ roaster }: { roaster: Roaster }) {
  return (
    <span className="relative block aspect-400/489 w-9">
      <Image src="/shelf/pouch-flat.webp" alt="" fill sizes="36px" className="object-contain" />
      {/* Just below the middle: on the flat of the face, clear of the zip seal. */}
      <span className="absolute inset-x-[24%] bottom-[28%] top-[38%] grid place-items-center">
        {roaster.logo ? (
          <Image
            src={roaster.logo}
            alt=""
            width={64}
            height={64}
            /* The optimizer refuses SVG and answers 400, and vector art has
               nothing to gain from resizing anyway. */
            unoptimized={roaster.logo.endsWith(".svg")}
            className="size-full object-contain opacity-90 brightness-0 invert"
          />
        ) : (
          <span className="text-2xs text-background dark:text-foreground">{roasterInitials(roaster.name)}</span>
        )}
      </span>
    </span>
  );
}

/**
 * Dots rather than stars. Stars would be the first decorative shape on a site
 * that is otherwise strictly typographic, and they carry a review-site tone
 * this list is trying to avoid.
 */
function Rating({ value }: { value: number }) {
  return (
    <span
      className="flex gap-1"
      role="img"
      aria-label={`${value} out of 5`}
    >
      {[1, 2, 3, 4, 5].map((n) => (
        <span
          key={n}
          className={cn(
            "h-1.5 w-1.5 rounded-full",
            n <= value ? "bg-foreground" : "bg-border-strong"
          )}
        />
      ))}
    </span>
  );
}
