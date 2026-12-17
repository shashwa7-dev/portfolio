import type { ReactNode } from "react";

const line = "fill-none stroke-subtle";
const box = "fill-background stroke-subtle";
const dot = "fill-signal";

/** One drawing per case study, by slug: its idea in hairlines, with one dot in the accent. */
const DRAWINGS: Record<string, ReactNode> = {
  // A small app lifted out of a bigger one.
  sloosh: (
    <>
      <rect className={box} x="30" y="24" width="62" height="46" rx="5" />
      <path className={line} d="M30 35h62M38 46h20M38 54h14" />
      <path className={line} strokeDasharray="3 3.5" d="M66 46h18v16H66z" />
      <rect className={box} x="84" y="42" width="46" height="34" rx="5" />
      <path className={line} d="M84 52h46" />
      <circle className={dot} cx="107" cy="64" r="4.5" />
    </>
  ),
  // Inputs joined into a graph.
  spacelab: (
    <>
      <path className={line} d="M54 32C74 32 68 50 86 50M54 68C74 68 68 50 86 50M108 50h16" />
      <rect className={box} x="26" y="23" width="28" height="18" rx="4" />
      <rect className={box} x="26" y="59" width="28" height="18" rx="4" />
      <rect className={box} x="82" y="39" width="28" height="22" rx="4" />
      <circle className={dot} cx="130" cy="50" r="4.5" />
    </>
  ),
  // One payer above many brands.
  "shared-workspaces": (
    <>
      <path className={line} d="M80 34v14M38 62v-8q0-6 6-6h72q6 0 6 6v8M66 48v14M94 48v14" />
      <circle className={dot} cx="80" cy="28" r="6" />
      {[29, 57, 85, 113].map((x) => (
        <rect key={x} className={box} x={x} y="62" width="18" height="14" rx="3.5" />
      ))}
    </>
  ),
  // A gallery with one tile still loading, already the right shape.
  "gallery-tiles": (
    <>
      <rect className={box} x="35" y="20" width="26" height="36" rx="3.5" />
      <rect className={box} x="35" y="61" width="26" height="19" rx="3.5" />
      <rect className={box} x="67" y="20" width="26" height="18" rx="3.5" />
      <rect className={line} strokeDasharray="3 3.5" x="67" y="43" width="26" height="37" rx="3.5" />
      <rect className={box} x="99" y="20" width="26" height="28" rx="3.5" />
      <rect className={box} x="99" y="53" width="26" height="27" rx="3.5" />
      <circle className={dot} cx="80" cy="61.5" r="4.5" />
    </>
  ),
  // Checks in front of a gate.
  "frontend-tests": (
    <>
      <path className={line} d="M24 50h74M112 50h24M106 30v40" />
      {[40, 64, 88].map((x) => (
        <g key={x}>
          <circle className={box} cx={x} cy="50" r="8" />
          <path className="fill-none stroke-signal" d={`m${x - 3.5} 50 2.5 2.5 4.5-5`} />
        </g>
      ))}
      <circle className={dot} cx="130" cy="50" r="4.5" />
    </>
  ),
};

/** The thumbnail beside a case study on its org's page. Decorative: the title names it. */
export default function StudyDrawing({ slug }: { slug: string }) {
  return (
    <span aria-hidden className="block aspect-[8/5] overflow-hidden rounded-lg bg-elevated">
      <svg viewBox="0 0 160 100" strokeWidth={1.25} strokeLinecap="round" strokeLinejoin="round" className="block size-full">
        {DRAWINGS[slug]}
      </svg>
    </span>
  );
}
