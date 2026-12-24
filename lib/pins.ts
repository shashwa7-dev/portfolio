import { getFilm, runtime } from "./creative";

export type TPin = {
  href: string;
  title: string;
  /** What it is, in one word, on the print's pill: "Film". */
  kind: string;
  /** One line on the print, and a short fact beside it (a film's running time). */
  line: string;
  fact?: string;
  /** A square picture, drawn as a small circle. */
  avatar: string;
  picture: { src: string; width: number; height: number };
};

function filmPin(slug: string): TPin {
  const film = getFilm(slug)!;
  const { src, width, height } = film.poster;
  return { href: `/creative/${slug}`, title: film.title, kind: "Film", line: film.line, fact: runtime(film), avatar: `/creative/${slug}/avatar.webp`, picture: { src, width, height } };
}

/** What is pinned on the homepage's first screen, picked by hand, newest first. Three at most. */
export const pins: TPin[] = [filmPin("good-kid")];
