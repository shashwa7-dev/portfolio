import StatClip from "./StatClip";
import { statEvidence } from "@/lib/homepage/evidence";
import type { Timeline } from "@/lib/homepage/timeline";
import { heroStats } from "@/lib/stats";
import { organizations } from "@/lib/workData";
export default function Stats({ timeline }: { timeline: Timeline }) {
  return heroStats.map((stat, index) => {
    const evidence = statEvidence(stat, timeline, organizations);
    return (
      <div
        key={stat.n}
        data-cell="stat"
        data-stat={["reach", "ship", "years"][index]}
        className="home-cell"
        title={evidence}
      >
        <StatClip index={index} />
        <div className="metric">
          <span className="value font-dot">{stat.n}</span>
          <span className="legend">{stat.c}</span>
          <span className="sr-only">{evidence}</span>
        </div>
      </div>
    );
  });
}
