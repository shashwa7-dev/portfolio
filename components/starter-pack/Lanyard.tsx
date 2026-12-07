import type { Ref } from "react";
import s from "./StarterPack.module.css";

/**
 * The strap and its metal clip. Paths are written by the simulation hook; the
 * clip is drawn around the slot's centre, so its bar sits in the slot and its
 * body above the badge, where the strap ends.
 */
export default function Lanyard({
  edgeRef,
  fillRef,
  stitchRef,
  clipRef,
}: {
  edgeRef: Ref<SVGPathElement>;
  fillRef: Ref<SVGPathElement>;
  stitchRef: Ref<SVGPathElement>;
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
      <path ref={edgeRef} className={s.ropeEdge} fill="none" strokeWidth={28} strokeLinecap="round" strokeLinejoin="round" />
      <path ref={fillRef} className={s.ropeFill} fill="none" strokeWidth={24} strokeLinecap="round" strokeLinejoin="round" />
      <path ref={stitchRef} fill="none" stroke="#fff" strokeWidth={1.6} strokeDasharray="6 5" opacity={0.12} />
      <g ref={clipRef}>
        <rect x={-16} y={-30} width={32} height={26} rx={6} fill="url(#sp-metal)" />
        <path d="M-10 -29.5 H10" stroke="#fff" strokeWidth={1} strokeLinecap="round" />
        <rect x={-12} y={-4} width={24} height={8} rx={4} fill="url(#sp-metal)" />
      </g>
    </svg>
  );
}
