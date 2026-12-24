import { organizations } from "@/lib/workData";
import { clients } from "@/lib/clients";
import { formatPeriod, formatTenure, isCurrent } from "@/lib/tenure";
import { baseUrl } from "@/app/sitemap";
import { markdownResponse } from "@/lib/markdownResponse";
import { stats } from "@/lib/stats";
import { LEDE, ROLE, STRIP_PHRASES } from "@/lib/homepage/content";

/**
 * Homepage rendered as `text/markdown`. The root middleware rewrites
 * `/` with `Accept: text/markdown` to this route; agents see a structured
 * site summary composed from the same source data the React homepage uses.
 *
 * Direct GET also works for testing.
 */
export const dynamic = "force-static";

export function GET() {
  return markdownResponse(composeHomepageMarkdown());
}

function composeHomepageMarkdown(): string {
  const lines: string[] = [];

  // Header + bio: the same positioning as the homepage's first screen.
  lines.push("# Shashwat Tripathi, Frontend / design engineer");
  lines.push("");
  lines.push(`> ${LEDE}`);
  lines.push("");
  lines.push(`${ROLE}. ${STRIP_PHRASES[0]}.`);
  lines.push("");

  // At-a-glance stats, from lib/stats.ts, with the brands behind each number.
  lines.push("## At a glance");
  lines.push("");
  for (const s of stats) {
    const by = s.orgs ? ` (${s.orgs.map((o) => o.name).join(", ")})` : "";
    lines.push(`- **${s.n}** ${s.c}${by}`);
  }
  lines.push("");

  // Currently building
  const current = organizations.find((o) => isCurrent(o.period));
  if (current) {
    lines.push("## Currently building");
    lines.push("");
    lines.push(
      `**${current.name}**: ${current.role} (${formatPeriod(current.period)})`
    );
    lines.push("");
    lines.push(current.description);
    lines.push("");
    if (current.links) {
      if (current.links.web) lines.push(`- Site: ${current.links.web}`);
      if (current.links.app) lines.push(`- App: ${current.links.app}`);
      if (current.links.twitter) lines.push(`- X: ${current.links.twitter}`);
      lines.push("");
    }
  }

  // Experience snapshot
  lines.push("## Experience");
  lines.push("");
  for (const org of organizations) {
    lines.push(`### ${org.name}`);
    lines.push(
      `*${org.role}* · ${formatPeriod(org.period)} · ${formatTenure(org.period)}`
    );
    lines.push("");
    lines.push(org.description);
    lines.push("");
    if (org.highlights.length > 0) {
      for (const h of org.highlights) lines.push(`- ${h}`);
      lines.push("");
    }
    lines.push(
      `Full overview + contributions log (markdown-negotiable): ${baseUrl}work/${org.slug}`
    );
    lines.push("");
  }

  // Brand affiliations
  lines.push("## Worked with");
  lines.push("");
  for (const c of clients) {
    lines.push(`- **${c.name}**: ${c.contribution}`);
  }
  lines.push("");

  // Discovery / further reading
  lines.push("## Explore");
  lines.push("");
  lines.push(`- Blog posts: ${baseUrl}blogs`);
  lines.push(`- Side projects: ${baseUrl}projects`);
  lines.push(`- Creative (films): ${baseUrl}creative`);
  lines.push(`- Reading list: ${baseUrl}books`);
  lines.push(`- Shelf: ${baseUrl}shelf`);
  lines.push(`- CV: ${baseUrl}cv`);
  lines.push(`- Agent index: ${baseUrl}.well-known/llms.txt`);
  lines.push("");

  // Contact
  lines.push("## Contact");
  lines.push("");
  lines.push("- Email: contact@shashwa7.in");
  lines.push(`- Site: ${baseUrl}`);
  lines.push("");

  return lines.join("\n");
}
