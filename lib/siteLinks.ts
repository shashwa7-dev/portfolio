/**
 * Where this site links, in one place.
 *
 * The header and the footer both list the same routes, and the contact section
 * and the footer both list the same profiles. Kept apart they drift: a route
 * added to the navbar quietly goes missing from the footer, and nobody notices
 * because both look complete on their own.
 */

export type NavLink = {
  label: string;
  href: string;
  /**
   * The route this link owns, for the current-page state. Omitted for homepage
   * anchors: knowing whether "Work" or "Projects" is current would take scroll
   * tracking, and marking both active on `/` is worse than marking neither.
   */
  match?: string;
  /** A mono side value shown beside the label, such as "llms.txt". */
  value?: string;
};

export const navLinks: NavLink[] = [
  { label: "Work", href: "/#experience" },
  { label: "Projects", href: "/#projects" },
  { label: "Writing", href: "/blogs", match: "/blogs" },
  { label: "Shelf", href: "/shelf", match: "/shelf" },
  { label: "CV", href: "/cv", match: "/cv" },
];

/** The footer's Site column: the header's routes, then Creative and Coffee. */
export const footerSite: NavLink[] = [
  ...navLinks,
  { label: "Creative", href: "/creative", match: "/creative" },
  { label: "Coffee", href: "/coffee", match: "/coffee" },
];

/** The footer's Extras column: the toys and the agent entry point. */
export const footerExtras: NavLink[] = [
  { label: "Souvenir card", href: "/card", match: "/card" },
  { label: "Play Vice Hunt", href: "/vice-hunt", match: "/vice-hunt" },
  { label: "For agents", href: "/.well-known/llms.txt", value: "llms.txt" },
];

export const LICENSE_URL = "https://github.com/shashwa7-dev/portfolio/blob/master/LICENSE";

/** Named rather than keyed by icon, so the icon stays a rendering concern. */
export type SocialLink = {
  name: "GitHub" | "LinkedIn" | "Twitter";
  /** What a visitor reads: "X", where `name` stays "Twitter" for the icon map. */
  label: "GitHub" | "LinkedIn" | "X";
  /** The account as written on the profile page. */
  handle: string;
  href: string;
};

export const socialLinks: SocialLink[] = [
  { name: "GitHub", label: "GitHub", handle: "shashwa7-dev", href: "https://github.com/shashwa7-dev" },
  { name: "LinkedIn", label: "LinkedIn", handle: "in/shashwa7", href: "https://www.linkedin.com/in/shashwa7/" },
  /* Named "Twitter" on purpose, against both the mark and the URL. The icon
     is Phosphor's `XLogo` and the link goes to x.com, but the word people still
     search for and recognise is Twitter, so that is what `name` says (`label` is the visible "X"). It is
     the accessible name on an icon-only link in the footer and the Contact
     section. Deliberate: do not "fix" it to match the logo. */
  { name: "Twitter", label: "X", handle: "@offcod8", href: "https://x.com/offcod8" },
];

export const contactEmail = "contact@shashwa7.in";

/**
 * Where Shashwat works from.
 *
 * Here rather than in whichever component happened to show it first, for the
 * reason at the top of this file: the hero states it and so does the contact
 * section, and two copies of a fact drift the moment one of them is edited.
 *
 * `data/cv.md` keeps its own copy on purpose. It is markdown read at build time
 * and cannot import this, and it is the single source the PDF is generated
 * from, so its contact line has to stay self-contained.
 */
export const location = {
  /** IATA code. What the hero's compact row has room for. */
  code: "BLR",
  /** What prose surfaces show, and what assistive tech gets in place of the code. */
  name: "Bengaluru, India",
  /** Shashwat's zone, not the visitor's. That is the whole point of showing it. */
  timeZone: "Asia/Kolkata",
  tzLabel: "IST",
};
