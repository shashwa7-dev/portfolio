import type { Ref } from "react";
import { STRANDS } from "@/lib/starter-pack/strands";
import s from "./StarterPack.module.css";

/**
 * The strap (two thin threads, one path with two subpaths) and its metal clip.
 * The path is written by the simulation hook; the
 * clip is drawn around the slot's centre, so its bar sits in the slot and its
 * body above the badge, where the strap ends.
 */
export default function Lanyard({
  fillRef,
  clipRef,
}: {
  fillRef: Ref<SVGPathElement>;
  clipRef: Ref<SVGGElement>;
}) {
  return (
    <svg className={s.rope} aria-hidden>
      <defs>
        <linearGradient id="sp-metal" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e6e4e0" />
          <stop offset="1" stopColor="#9c9892" />
        </linearGradient>
      </defs>
      <path ref={fillRef} className={s.ropeFill} fill="none" strokeWidth={STRANDS.thickness} strokeLinecap="round" strokeLinejoin="round" />
      <g ref={clipRef}>
        <rect x={-16} y={-30} width={32} height={26} rx={6} fill="url(#sp-metal)" />
        <path d="M-10 -29.5 H10" stroke="#fff" strokeWidth={1} strokeLinecap="round" />
        <rect x={-12} y={-4} width={24} height={8} rx={4} fill="url(#sp-metal)" />
      </g>
    </svg>
  );
}
