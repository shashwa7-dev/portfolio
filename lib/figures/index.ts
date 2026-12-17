import type { TFigureName } from "@/lib/caseStudies/types";
import { inspectionLine, LINE_LOOP } from "./inspectionLine";
import { loadWalls, WALL_LOOP } from "./loadWalls";
import { MARBLE_LOOP, marbleRun } from "./marbleRun";
import { CARD_LOOP, oneCard } from "./oneCard";
import { CHECK_LOOP, sizeCheck } from "./sizeCheck";
import { twoDoorPress } from "./twoDoorPress";

/** A loop's length, the moment it is drawn at when still, and when each of its lines begins, in seconds. */
export type TLoop = { length: number; rest: number; lines: number[] };

/** Each figure's drawing, with a loop's clock or the number of steps it has poses for. Server only: the geometry never reaches the browser. */
const FIGURES: Record<TFigureName, { draw: () => string; steps?: number; loop?: TLoop }> = {
  "size-check": { draw: sizeCheck, loop: CHECK_LOOP },
  "load-walls": { draw: loadWalls, loop: WALL_LOOP },
  "marble-run": { draw: marbleRun, loop: MARBLE_LOOP },
  "one-card": { draw: oneCard, loop: CARD_LOOP },
  "two-door-press": { draw: twoDoorPress, steps: 2 },
  "inspection-line": { draw: inspectionLine, loop: LINE_LOOP },
};

export const drawFigure = (name: TFigureName) => FIGURES[name].draw();
export const figureLoop = (name: TFigureName) => FIGURES[name].loop;
export const figureSteps = (name: TFigureName) => FIGURES[name].loop?.lines.length ?? FIGURES[name].steps;
