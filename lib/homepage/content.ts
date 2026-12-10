export const ROLE = "Design engineer, Bengaluru";
export const LEDE = "I build interfaces that scale to millions and still feel hand-made.";

/** The three phrases on the strip; the address between them is `contactEmail`. */
export const STRIP_PHRASES = [
  "Open to work",
  "Design engineering for AI and Web3 teams",
  "Bengaluru, working worldwide",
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
