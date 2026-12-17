export type TVideo = { src: string; poster: string; width: number; height: number };
export type TClip = { video: TVideo; label: string; caption: string };
/** Whose picture a side of a comparison shows. */
export type TProductTag = {
  label: string;
  logo: string;
  /** How bright its screens are in the top corner, which sets the name's ink. */
  screen: "light" | "dark";
};
export type TCompare = {
  title: string;
  left: TProductTag & { video: TVideo };
  right: TProductTag & { video: TVideo };
  caption: string;
};
export type TStill = { src: string; alt: string; width: number; height: number };
export type TStillCompare = {
  title: string;
  left: TProductTag & { still: TStill };
  right: TProductTag & { still: TStill };
  caption: string;
};
export type TSide = { label: string; text: string };

export type TStudyBlock =
  | { kind: "heading"; text: string }
  | { kind: "text"; text: string } // `**word**` is strong; no other markup
  | { kind: "compare-stills"; compare: TStillCompare }
  | { kind: "clips"; items: [TClip, TClip] }
  | { kind: "compare"; compare: TCompare }
  | { kind: "diagram"; title: string; sides: [TSide, TSide]; shared?: string }
  | { kind: "belief"; text: string };

export type TCaseStudy = {
  slug: string;
  org: string;
  productId: string;
  title: string;
  /** "Product thinking and frontend" */
  kind: string;
  date?: string;
  /** Facts after the date: "end to end", "ShopOS and Enterprise" */
  notes: string[];
  /** One short sentence under the title on the org page. */
  line: string;
  /** The lede on the story's own page. */
  summary: string;
  body: TStudyBlock[];
};

export type TWorkItem = {
  term: string; // no trailing full stop; the renderer adds it
  text: string;
  link?: { href: string; label: "Case study" | "How it works" };
};
export type TProductStory = {
  id: string; // also the anchor on the org page
  name: string;
  logo: string;
  date: string;
  link?: string;
  blurb: string;
  /** One clip fills the column; two sit side by side. */
  demo?: TClip[];
  did: { heading: "Frontend and design" | "Product"; items: TWorkItem[] }[];
};
export type TOrgStory = { org: string; intro: string; products: TProductStory[] };
