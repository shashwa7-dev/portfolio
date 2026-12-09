/**
 * Helpers for the /work/<org> header: the intro sentence with each product
 * it names linked to that product's entry, and the engagement in words.
 */

export type IntroSegment = string | { id: string; phrase: string };

/**
 * Splits `text` into plain runs and the given phrases, in text order. Each
 * phrase is matched at its first occurrence; one that is not in the text is
 * skipped, so the segments always join back to `text` exactly.
 */
export function splitMentions(
  text: string,
  mentions: { id: string; phrase: string }[]
): IntroSegment[] {
  const found = mentions
    .map((m) => ({ ...m, at: text.indexOf(m.phrase) }))
    .filter((m) => m.phrase && m.at > -1)
    .sort((a, b) => a.at - b.at);

  const out: IntroSegment[] = [];
  let cursor = 0;
  for (const { id, phrase, at } of found) {
    if (at < cursor) continue; // overlaps the previous phrase
    if (at > cursor) out.push(text.slice(cursor, at));
    out.push({ id, phrase });
    cursor = at + phrase.length;
  }
  if (cursor < text.length) out.push(text.slice(cursor));
  return out;
}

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
