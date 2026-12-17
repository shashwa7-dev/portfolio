import { Fragment } from "react";
import CompareSlider from "@/components/case-study/CompareSlider";
import CompareStills from "@/components/case-study/CompareStills";
import DemoVideo from "@/components/case-study/DemoVideo";
import { splitStrong } from "@/lib/caseStudies/text";
import type { TStudyBlock } from "@/lib/caseStudies/types";
import { slugify } from "@/lib/toc";

/**
 * A case study's story. Every block is a direct child of `.prose`, which sets
 * the space between them (app/globals.css), so the stories keep the blog's
 * rhythm. Media groups are one outer `<figure>` for the same reason.
 */
export default function StudyBody({ body }: { body: TStudyBlock[] }) {
  return (
    <div className="prose work-story">
      {body.map((block, i) => (
        <Block key={i} block={block} />
      ))}
    </div>
  );
}

function Block({ block }: { block: TStudyBlock }) {
  switch (block.kind) {
    case "heading":
      return <h2 id={slugify(block.text)}>{block.text}</h2>;
    case "text":
      return (
        <p>
          {splitStrong(block.text).map((run, i) =>
            run.strong ? <strong key={i}>{run.text}</strong> : <Fragment key={i}>{run.text}</Fragment>
          )}
        </p>
      );
    case "compare-stills":
      return <CompareStills compare={block.compare} />;
    case "clips":
      return (
        <figure className="grid gap-3 sm:grid-cols-2">
          {block.items.map((clip) => (
            <DemoVideo key={clip.label} clip={clip} />
          ))}
        </figure>
      );
    case "compare":
      return <CompareSlider compare={block.compare} />;
    case "diagram":
      return (
        <figure>
          <figcaption className="text-sm font-semibold">{block.title}</figcaption>
          <div className="mt-2 grid gap-3 sm:grid-cols-2">
            {block.sides.map((side) => (
              <div key={side.label} className="rounded-lg border border-border bg-card p-3.5 text-sm">
                <p className="font-semibold">{side.label}</p>
                <p className="mt-1 text-muted-foreground">{side.text}</p>
              </div>
            ))}
          </div>
          {block.shared && (
            <p className="mt-3 border-t border-border pt-2 text-center text-xs text-muted-foreground">
              {block.shared}
            </p>
          )}
        </figure>
      );
    case "belief":
      return <p className="border-l-2 border-signal pl-3.5">{block.text}</p>;
  }
}
