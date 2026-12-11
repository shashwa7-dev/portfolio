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
  return heroStats.map((stat) => (
    <div key={stat.n} data-cell="stat" data-stat={SPOT[stat.evidence.kind]} className="home-cell stat">
      <span className="font-dot text-numeral">{stat.n}</span>
      <span className="stat-caption-slot font-mono text-meta">
        <span className="stat-caption text-muted-foreground">{stat.c}</span>
        <span className="sr-only">: </span>
        <span className="stat-evidence text-signal">{statEvidence(stat, timeline, organizations)}</span>
      </span>
    </div>
  ));
}
