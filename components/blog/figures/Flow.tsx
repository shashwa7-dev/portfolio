import type { CSSProperties, ReactNode } from "react";
import { ArrowUUpLeft } from "@phosphor-icons/react/ssr";
import { DRAW_STEPS_MAX } from "@/lib/blog/figures/drawIn";
import { flowCount, parseFlow, type DrawAt, type FlowData, type FlowLane, type FlowPart, type FlowStep } from "@/lib/blog/figures/flow";
import { figureTitle } from "@/lib/blog/figures/parse";
import { DrawnFigure } from "./Figure";
import { collectParts, partOutside } from "./parts";

/** One step of a `Flow`: `<Step label="..." note="..." />`, with `copies="a, b"`, `fails="..."` or `accent`. */
export const Step = partOutside("Step", "Flow");
/** One lane of the Flow's fork: `<Lane label="a question">` holding its `Step`s. */
export const Lane = partOutside("Lane", "Flow");

/**
 * Numbered steps down a rail, an ordered list (so it wraps, zooms and reads
 * as a list), with at most one fork into 2 or 3 lanes that end, or join when
 * a step follows them:
 *
 * <Flow title="..." caption="...">
 *   <Step label="/api/chat" note="..." />
 *   <Lane label="a question"><Step label="Gemini" /></Lane>
 *   <Lane label="an email"><Step label="collect" /><Step label="preview" accent /></Lane>
 * </Flow>
 */
export default function Flow({ title, caption, children }: { title: string; caption: string; children?: ReactNode }) {
  const name = figureTitle(title, "Flow");
  const where = `Flow "${name}"`;
  const data = parseFlow(name, readParts(children, where));
  return (
    <DrawnFigure where={where} caption={caption} count={flowCount(data)}>
      <FlowList data={data} title={name} />
    </DrawnFigure>
  );
}

/** The parts in order; a Lane's own parts read the same way, so a Lane in a Lane reaches `parseFlow` and gets its own message. */
function readParts(children: ReactNode, where: string): FlowPart[] {
  return collectParts(children, [Step, Lane], where).map(({ part, props }) =>
    part === "Lane"
      ? { part: "Lane", props, parts: readParts(props.children as ReactNode, `${where}, lane`) }
      : { part: "Step", props }
  );
}

const draw = (at: DrawAt) =>
  ({ "--i-par": Math.min(at.par, DRAW_STEPS_MAX), "--i-stack": Math.min(at.stack, DRAW_STEPS_MAX) }) as CSSProperties;

/** "after A or B", "after A, B or C". */
function afterLanes(lanes: FlowLane[]): string {
  const letters = lanes.map((l) => l.letter);
  return `after ${letters.slice(0, -1).join(", ")} or ${letters[letters.length - 1]}`;
}

function FlowList({ data, title }: { data: FlowData; title: string }) {
  const { before, lanes, after } = data;
  const fork = lanes.length === 0 ? undefined : after.length ? "join" : "end";
  return (
    <div className="flow" data-lanes={lanes.length || undefined} data-fork={fork} style={lanes.length ? ({ "--lanes": lanes.length } as CSSProperties) : undefined}>
      <ol className="flow-steps" aria-label={title}>
        {before.map((s, i) => {
          const forks = fork !== undefined && i === before.length - 1;
          return (
            <FlowItem key={s.n} step={s} rail={forks || i < before.length - 1 || after.length > 0}>
              {forks && <Lanes lanes={lanes} fork={fork} joinAt={after[0]?.at} />}
            </FlowItem>
          );
        })}
        {after.map((s, i) => (
          <FlowItem key={s.n} step={s} rail={i < after.length - 1} from={i === 0 ? afterLanes(lanes) : undefined} />
        ))}
      </ol>
    </div>
  );
}

function FlowItem({ step, rail, from, children }: { step: FlowStep; rail: boolean; from?: string; children?: ReactNode }) {
  return (
    <li className="flow-step" data-accent={step.accent || undefined} data-forks={children ? true : undefined}>
      <span className="flow-dot flow-draw flow-rise" aria-hidden="true" style={draw(step.at)}>
        {step.n}
      </span>
      <div className="flow-body">
        <div className="flow-text">
          {rail && <span className="flow-rail flow-draw" aria-hidden="true" style={draw(step.at)} />}
          <div className="flow-draw flow-rise" style={draw(step.at)}>
            {from && <span className="flow-after">{from}</span>}
            <span className="flow-name">{step.label}</span>
            {step.copies.length > 0 && (
              <ul className="flow-copies">
                {step.copies.map((c, i) => (
                  <li key={c} className="flow-copy" data-accent={step.accent && i === 0 ? "true" : undefined}>
                    {c}
                  </li>
                ))}
              </ul>
            )}
            {step.note && <p className="flow-note">{step.note}</p>}
            {step.fails && (
              <p className="flow-fails">
                <ArrowUUpLeft aria-hidden />
                fails: {step.fails}
              </p>
            )}
          </div>
        </div>
        {children}
      </div>
    </li>
  );
}

function Lanes({ lanes, fork, joinAt }: { lanes: FlowLane[]; fork: "end" | "join"; joinAt?: DrawAt }) {
  return (
    <div className="flow-lanes">
      <span className="flow-fork flow-draw" aria-hidden="true" style={draw(lanes[0].steps[0].at)} />
      {lanes.map((lane) => (
        <div key={lane.letter} className="flow-lane">
          <span className="flow-trunk flow-draw" aria-hidden="true" style={draw(lane.steps[0].at)} />
          <div className="flow-lane-box">
            <span className="flow-drop flow-draw" aria-hidden="true" style={draw(lane.steps[0].at)} />
            <p className="flow-lane-head flow-draw flow-rise" style={draw(lane.steps[0].at)}>
              {lane.letter} · {lane.label}
            </p>
            <ol className="flow-steps">
              {lane.steps.map((s, m) => (
                <FlowItem key={s.n} step={s} rail={m < lane.steps.length - 1 || fork === "join"} />
              ))}
            </ol>
            {fork === "end" && <span className="flow-end flow-draw" aria-hidden="true" style={draw(lane.end)} />}
          </div>
        </div>
      ))}
      {fork === "join" && joinAt && (
        <>
          <span className="flow-carry flow-draw" aria-hidden="true" style={draw(lanes[0].steps[0].at)} />
          <span className="flow-join flow-draw" aria-hidden="true" style={draw(joinAt)} />
        </>
      )}
    </div>
  );
}
