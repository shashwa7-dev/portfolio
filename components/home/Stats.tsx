import { statEvidence } from "@/lib/homepage/evidence";
import type { Spot, Timeline } from "@/lib/homepage/timeline";
import { heroStats, type Stat } from "@/lib/stats";
import { organizations } from "@/lib/workData";

/** Which spotlight each kind of evidence drives. */
const SPOT: Record<NonNullable<Stat["evidence"]>["kind"], Spot> = {
  project: "reach",
  ships: "ship",
  span: "years",
};

/**
 * The hero's three numbers, one cell each on L2 and L4. Each caption has its
 * evidence stacked under it, shown in its place while the hero's
 * `data-focus` names that stat (CSS, "Homepage stats and timeline" in
 * app/globals.css). The evidence is built from the data, never typed.
 */
export default function Stats({ timeline }: { timeline: Timeline }) {
  return heroStats.map((stat) => (
    <div key={stat.n} data-stat={SPOT[stat.evidence!.kind]} className="stat">
      <span className="font-dot text-numeral">{stat.n}</span>
      <span className="stat-caption-slot font-mono text-meta">
        <span className="stat-caption text-muted-foreground">{stat.c}</span>
        <span className="sr-only">: </span>
        <span className="stat-evidence text-signal">{statEvidence(stat, timeline, organizations)}</span>
      </span>
    </div>
  ));
}
