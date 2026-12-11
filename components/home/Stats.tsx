import StatClip from "@/components/home/StatClip";
import { reachClip, shippedClip, yearsClip } from "@/lib/homepage/clips";
import { statEvidence } from "@/lib/homepage/evidence";
import type { Spot, Timeline } from "@/lib/homepage/timeline";
import { heroStats, type HeroStat } from "@/lib/stats";
import { organizations } from "@/lib/workData";

/** Which spotlight each kind of evidence drives. */
const SPOT: Record<HeroStat["evidence"]["kind"], Spot> = {
  project: "reach",
  ships: "ship",
  span: "years",
};

/** Each stat's dot clip, by the spotlight it drives (index: reach, ship, years). */
const CLIPS: Record<Spot, (months: number) => ReturnType<typeof reachClip>> = {
  reach: () => reachClip(),
  ship: () => shippedClip(),
  years: (months) => yearsClip(Math.ceil(months / 12)),
};
const ORDER: Spot[] = ["reach", "ship", "years"];

/**
 * The hero's three numbers, a cell each in the stats row, between the first
 * two a hairline. Each sits at its cell's foot, right-aligned: the numeral,
 * then its caption with its evidence stacked under it, shown in its place
 * while the hero's `data-focus` names that stat (CSS, "Homepage stats and
 * timeline" in app/globals.css). The evidence is built from the data, never
 * typed, and wraps inside its cell (at most two lines: EVIDENCE_MAX_CHARS in
 * lib/homepage/grid.ts).
 */
export default function Stats({ timeline }: { timeline: Timeline }) {
  return heroStats.map((stat) => {
    const spot = SPOT[stat.evidence.kind];
    return (
      <div key={stat.n} data-cell="stat" data-stat={spot} className="home-cell stat">
        <StatClip dots={CLIPS[spot](timeline.months)} index={ORDER.indexOf(spot)} />
        <span className="font-dot text-numeral">{stat.n}</span>
        <span className="stat-caption-slot font-mono text-meta">
          <span className="stat-caption text-muted-foreground">{stat.c}</span>
          <span className="sr-only">: </span>
          <span className="stat-evidence text-signal">{statEvidence(stat, timeline, organizations)}</span>
        </span>
      </div>
    );
  });
}
