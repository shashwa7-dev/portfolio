/** A picture in `public/`, with its real size. */
export type TShot = {
  src: string;
  alt: string;
  width: number;
  height: number;
  /** Which part to keep when the frame is a different shape (CSS object-position). */
  focus?: string;
};

/** What a stretch of the film sounds like: its song is clear, muffled, or there is none. */
export type TSongState = "clear" | "muffled" | "none";
export type TSound = {
  /** Loudness in even steps over the whole film, in percent of the loudest. */
  heights: number[];
  /** Which song plays from which step on. Song 0 is no song. */
  runs: { from: number; song: number; state: TSongState }[];
};

export type TSong = {
  feeling: string;
  song: string;
  /** Where it starts in the film, "1:54". */
  at: string;
  line: string;
  /** Its colour on the graph and in the stroke under its feeling. */
  tint: string;
  shot: TShot;
  /** Show the whole frame on black instead of filling the card. */
  whole?: boolean;
};

export type TPerson = { name: string; lines: string[]; shot: TShot };
export type TInfluence = { side: "good" | "bad"; label: string; name: string; text: string; shot: TShot };
export type TQuiet = "muffled" | "low" | "wordless" | "none";

/** One section of a film's page. `FilmPage` draws them in the record's order. */
export type TFilmSection =
  /** `lead` may hold one *title in italics*. */
  | { kind: "album"; title: string; lead: string; text: string; shots: TShot[]; caption: string }
  | { kind: "people"; title: string; lead: TPerson; say: string; pair: [TInfluence, TInfluence] }
  | { kind: "songs"; title: string; text: string; soundLabel: string; sound: TSound; songs: TSong[] }
  | { kind: "quiet"; title: string; text: string; rules: { how: TQuiet; name: string; why: string; text: string }[] }
  | { kind: "yellow"; title: string; say: string; lead: string; text: string; shot: TShot }
  | { kind: "strip"; title: string; text: string; strip: TShot; ends: [string, string]; steps: { name: string; text: string; shot: TShot }[] }
  | { kind: "pair"; title: string; text: string; shots: [TShot & { caption: string }, TShot & { caption: string }] }
  | {
      kind: "made";
      title: string;
      text: string;
      facts: { value: string; label: string }[];
      compare: { title: string; left: TShot & { label: string }; right: TShot & { label: string } };
    };

export type TFilm = {
  slug: string;
  number: string;
  title: string;
  /** ISO date it came out. */
  date: string;
  minutesToRead: number;
  /** The one line on its card. */
  line: string;
  /** What a search result and a shared link say it is. */
  share: { title: string; description: string };
  /** The question in the film's colour, said only at the top. */
  ask: string;
  lede: string;
  poster: TShot;
  video: { youtubeId: string; minutes: number; seconds: number };
  sections: TFilmSection[];
  /** The closing thought the visitor paints on. */
  close: string;
  credit: string;
};
