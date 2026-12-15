import type { ReactNode } from "react";
import { ArrowUpRight } from "@phosphor-icons/react/ssr";

/**
 * The one meta line: facts in a row, `·` between them, wrapping on narrow
 * screens. Used under the title of a project page, an org page and each
 * diary entry. Falsy items are dropped, so callers can pass `cond && item`.
 */
export function MetaLine({ items, className }: { items: ReactNode[]; className?: string }) {
  const shown = items.filter(Boolean);
  if (shown.length === 0) return null;
  return (
    <div
      className={`flex flex-wrap items-center gap-x-5 gap-y-1 overflow-clip [overflow-clip-margin:4px] text-sm text-muted-foreground${className ? ` ${className}` : ""}`}
    >
      {shown.map((item, i) => (
        <span key={i} className="relative inline-flex items-center">
          {/* A separator sits in the gap, so it disappears at the start of a wrapped line. */}
          {i > 0 && <span aria-hidden className="absolute -left-2.5 -translate-x-1/2 text-border-strong">·</span>}
          {item}
        </span>
      ))}
    </div>
  );
}

/** An outbound link inside a meta line: underlined label and a small arrow. */
export function MetaLink({ href, label }: { href: string; label: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="group inline-flex items-center gap-0.5 text-foreground"
    >
      <span className="underline decoration-border-strong underline-offset-4 transition-colors duration-fast ease-out group-hover:decoration-foreground">
        {label}
      </span>
      <ArrowUpRight size={12} aria-hidden className="shrink-0" />
    </a>
  );
}
