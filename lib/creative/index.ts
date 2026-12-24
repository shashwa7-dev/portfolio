import { goodKid } from "./good-kid";
import type { TFilm, TSongState, TSound } from "./types";

/** Newest first. The Creative page, the sitemap and the markdown version read this. */
export const films: TFilm[] = [goodKid];

export function getFilm(slug: string): TFilm | undefined {
  return films.find((film) => film.slug === slug);
}

/** "12:26" */
export function runtime({ video }: TFilm): string {
  return `${video.minutes}:${String(video.seconds).padStart(2, "0")}`;
}

/** "December 2026", or "Dec 2026" */
export function filmDate({ date }: TFilm, month: "long" | "short" = "long"): string {
  return new Date(date).toLocaleDateString("en-GB", { month, year: "numeric", timeZone: "UTC" });
}

export type TSoundBar = { song: number; state: TSongState; height: number };

/** One entry per bar of the sound graph. */
export function soundBars({ heights, runs }: TSound): TSoundBar[] {
  let run = 0;
  return heights.map((height, i) => {
    if (runs[run + 1]?.from === i) run++;
    return { song: runs[run].song, state: runs[run].state, height };
  });
}
