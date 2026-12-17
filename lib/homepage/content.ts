export const ROLE = "Frontend / design engineer, Bengaluru";
export const LEDE = "I design and build interfaces that scale to millions and still feel hand-made.";

/** The two phrases on the strip; `Strip.tsx` runs `contactEmail` after them. */
export const STRIP_PHRASES = [
  "Open to work",
  "Frontend / design engineer for AI and Web3 teams",
] as const;

const pad2 = (n: number) => String(n).padStart(2, "0");

export function heroIndex(counts: { orgs: number; projects: number; posts: number }): {
  label: string;
  href: string;
  count: string;
}[] {
  return [
    { label: "Work", href: "/#experience", count: pad2(counts.orgs) },
    { label: "Projects", href: "/#projects", count: pad2(counts.projects) },
    { label: "Writing", href: "/blogs", count: pad2(counts.posts) },
    { label: "Coffee", href: "/coffee", count: "↗" },
  ];
}

export function copyAnnouncement(ok: boolean, email: string): string {
  return ok ? "Email address copied" : `Couldn't copy. The address is ${email}`;
}
