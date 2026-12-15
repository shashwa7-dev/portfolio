"use client";

import { Children, useState, type ReactNode } from "react";
import { CaretDown } from "@phosphor-icons/react/ssr";

/** Keep the project index short above the work diary. */
export default function CollapsibleGrid({
  children,
  visible = 4,
  className = "space-y-2",
}: {
  children: ReactNode;
  visible?: number;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const items = Children.toArray(children);

  if (items.length <= visible) return <ol className={className}>{items}</ol>;

  return (
    <div className="space-y-4">
      <ol className={className}>{open ? items : items.slice(0, visible)}</ol>
      <div className="flex justify-center">
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
          className="flex items-center gap-1.5 rounded-full border border-border-strong px-4 py-1.5 font-sans text-xs text-muted-foreground transition-colors duration-base ease-out hover:bg-muted hover:text-foreground"
        >
          {open ? "Show less" : `Show all ${items.length}`}
          <CaretDown
            aria-hidden
            weight="bold"
            className={`h-3 w-3 transition-transform duration-base ease-out ${open ? "rotate-180" : ""}`}
          />
        </button>
      </div>
    </div>
  );
}
