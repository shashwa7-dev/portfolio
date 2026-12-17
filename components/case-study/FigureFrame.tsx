import type { ReactNode } from "react";

/** What every case study figure shares: its title, its card, the line that changes, and its caption. */
export default function FigureFrame({ title, steps, now, caption, children }: { title: string; steps: string[]; now: number; caption: string; children: ReactNode }) {
  return (
    <figure>
      <p className="work-label">{title}</p>
      {children}
      {/* Every line holds its place, so the page below never jumps as they change. */}
      <div aria-hidden className="mt-2 grid text-sm text-foreground">
        {steps.map((line, i) => (
          <p key={line} className={`col-start-1 row-start-1 ${i === now ? "" : "invisible"}`}>
            {line}
          </p>
        ))}
      </div>
      <ol className="sr-only">
        {steps.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ol>
      <figcaption className="mt-1 text-xs text-muted-foreground">{caption}</figcaption>
    </figure>
  );
}

export const FIGURE_CARD = "relative mt-2 rounded-lg bg-elevated px-2 py-4 sm:px-6";
