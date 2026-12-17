/** Helpers for the /work/<org> header: the engagement in words, and its links. */

const EMPLOYMENT = { "full-time": "Full-time", contract: "Contract", internship: "Internship" } as const;
const MODE = { onsite: "onsite", remote: "remote", hybrid: "hybrid" } as const;

/** "Full-time, onsite", "Contract", "Remote", or null when neither is known. */
export function engagementLabel(
  employment?: keyof typeof EMPLOYMENT,
  workMode?: keyof typeof MODE
): string | null {
  const parts = [employment && EMPLOYMENT[employment], workMode && MODE[workMode]].filter(Boolean) as string[];
  if (parts.length === 0) return null;
  const label = parts.join(", ");
  return label[0].toUpperCase() + label.slice(1);
}

/**
 * The org's outbound links for its meta line: the labelled ones in Site,
 * App, X order, or else its single `link`, named "X" when it is an X
 * profile (Dehidden's is) and "Site" otherwise.
 */
export function orgLinks(org: {
  link?: string;
  links?: { web?: string; app?: string; twitter?: string };
}): { href: string; label: string }[] {
  if (org.links) {
    const { web, app, twitter } = org.links;
    return [
      web && { href: web, label: "Site" },
      app && { href: app, label: "App" },
      twitter && { href: twitter, label: "X" },
    ].filter((l): l is { href: string; label: string } => Boolean(l));
  }
  if (!org.link) return [];
  const host = new URL(org.link).hostname.replace(/^www\./, "");
  return [{ href: org.link, label: host === "x.com" || host === "twitter.com" ? "X" : "Site" }];
}
