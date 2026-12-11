import { CLIP, clipStart, type ClipDot } from "@/lib/homepage/clips";

/**
 * One stat's dot clip: a 7 x 7 figure, an unlit dot in every cell and the
 * lit dots over them, each entering at its own `--t` after the clip's
 * `--clip-start` (CSS, "Homepage stats and timeline" in app/globals.css).
 * Decoration only: the stat's number and caption say it all. Server
 * component; HeroInteractions flips `data-play` to replay it.
 */
export default function StatClip({ dots, index }: { dots: ClipDot[]; index: number }) {
  const size = CLIP.n * CLIP.cell;
  const centre = CLIP.cell / 2;
  const cells = Array.from({ length: CLIP.n * CLIP.n }, (_, i) => ({ x: i % CLIP.n, y: Math.floor(i / CLIP.n) }));
  return (
    <span
      className="stat-clip"
      data-play="load"
      style={{ "--clip-start": `${clipStart(index)}ms` } as React.CSSProperties}
      aria-hidden
    >
      <svg viewBox={`0 0 ${size} ${size}`}>
        {cells.map((c) => (
          <circle key={`${c.x}-${c.y}`} className="clip-off" cx={c.x * CLIP.cell + centre} cy={c.y * CLIP.cell + centre} r={CLIP.rOff} />
        ))}
        {dots.map((d) => (
          <circle
            key={`${d.x}-${d.y}`}
            className="clip-on"
            data-sig={d.sig ? "" : undefined}
            cx={d.x * CLIP.cell + centre}
            cy={d.y * CLIP.cell + centre}
            r={CLIP.rLit}
            style={{ "--t": `${d.t}ms` } as React.CSSProperties}
          />
        ))}
      </svg>
    </span>
  );
}
