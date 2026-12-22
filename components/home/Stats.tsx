import StatClip from "./StatClip";
import { statEvidence } from "@/lib/homepage/evidence";
import type { Timeline } from "@/lib/homepage/timeline";
import { heroStats } from "@/lib/stats";
import { organizations } from "@/lib/workData";

export type StatsLayout = "grouped" | "inline";

const cells = [
  { id: "reach", shortLabel: "users" },
  { id: "ship", shortLabel: "products" },
  { id: "years", shortLabel: "years" },
];

export default function Stats({
  timeline,
  layout,
}: {
  timeline: Timeline;
  layout?: StatsLayout;
}) {
  const inline = layout === "inline";
  const cards = heroStats.map((stat, index) => {
    const evidence = statEvidence(stat, timeline, organizations);
    const cell = cells[index];
    return (
      <div
        key={stat.n}
        data-cell="stat"
        data-stat={cell.id}
        className="home-cell"
        title={evidence}
      >
        {!inline && <StatClip index={index} />}
        <div className="metric">
          <span className="value type-number">{stat.n}</span>
          <span className="legend">
            {inline ? (
              <>
                <span aria-hidden>{cell.shortLabel}</span>
                <span className="sr-only">{stat.c}</span>
              </>
            ) : stat.c}
          </span>
          <span className="sr-only">{evidence}</span>
        </div>
      </div>
    );
  });

  return layout ? (
    <div className="home-stats" role="group" aria-label="Portfolio stats">
      {cards}
    </div>
  ) : cards;
}
