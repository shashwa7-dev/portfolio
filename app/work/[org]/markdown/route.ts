import { baseUrl } from "@/app/sitemap";
import { organizations, getOrganization, type TOrganization } from "@/lib/workData";
import { getDiary, type TDiaryEntry, type TOrgDiary } from "@/lib/diaryData";
import { getOrgStory } from "@/lib/caseStudies";
import { orgStoryMarkdown } from "@/lib/caseStudies/markdown";
import { markdownResponse } from "@/lib/markdownResponse";
import { formatPeriod } from "@/lib/tenure";

/**
 * Serves the org overview, with its case studies, projects or written log, as `text/markdown`. Reached either by
 * direct GET on this URL, or by the root middleware rewriting a request with
 * `Accept: text/markdown` from `/work/<org>`.
 */
export const dynamic = "force-static";

export async function generateStaticParams() {
  return organizations.map((o) => ({ org: o.slug }));
}

export async function GET(_req: Request, props: { params: Promise<{ org: string }> }) {
  const params = await props.params;
  const org = getOrganization(params.org);
  if (!org) {
    return new Response("Not found", { status: 404 });
  }
  const story = getOrgStory(params.org);
  if (story) return markdownResponse(orgStoryMarkdown(org, story));
  return markdownResponse(serializeOrg(org, getDiary(params.org)));
}

function serializeOrg(org: TOrganization, diary?: TOrgDiary): string {
  const { name, role, description, highlights, projects } = org;
  const lines: string[] = [];
  lines.push(`# ${name}`);
  lines.push("");
  lines.push(`**Role:** ${role}`);
  lines.push(`**Duration:** ${formatPeriod(org.period)}`);
  lines.push("");
  lines.push(description);
  lines.push("");

  if (highlights.length > 0) {
    lines.push("## Key contributions");
    lines.push("");
    highlights.forEach((h) => lines.push(`- ${h}`));
    lines.push("");
  }

  if (projects.length > 0) {
    lines.push("## Projects");
    lines.push("");
    for (const p of projects) {
      lines.push(`### [${p.title}](${baseUrl}work/${org.slug}/${p.slug})`, "");
      if (p.date) lines.push(`*${p.date}*`, "");
      lines.push(p.description, "");
      if (p.highlights?.length) lines.push(...p.highlights.map((h) => `- ${h}`), "");
      const stack = [...(p.stack.fe ?? []), ...(p.stack.be ?? [])];
      if (stack.length > 0) lines.push(`**Stack.** ${stack.join(", ")}`, "");
    }
  }

  if (diary) {
    if (diary.overview) {
      lines.push("## Overview");
      lines.push("");
      lines.push(diary.overview);
      lines.push("");
    }
    lines.push("## What I built");
    lines.push("");
    diary.featured.forEach((entry, i) => {
      lines.push(...serializeEntry(entry, i + 1));
    });
  }

  return lines.join("\n");
}

function serializeEntry(entry: TDiaryEntry, index: number): string[] {
  const num = String(index).padStart(2, "0");
  const lines: string[] = [
    `### ${num} · ${entry.title}`,
    "",
    entry.link ? `*${entry.date}* · [Live](${entry.link})` : `*${entry.date}*`,
    "",
    entry.summary,
    "",
  ];
  if (entry.context) {
    lines.push("**Context.** " + entry.context);
    lines.push("");
  }
  lines.push("**Contributions.**");
  lines.push("");
  entry.contributions.forEach((c) => lines.push(`- ${c}`));
  lines.push("");
  if (entry.impact) {
    lines.push(`**Impact.** ${[entry.impact, entry.impactDetail].filter(Boolean).join(" ")}`);
    lines.push("");
  }
  if (entry.stack && entry.stack.length > 0) {
    lines.push(`**Stack.** ${entry.stack.join(", ")}`);
    lines.push("");
  }
  // Reserved slots without a capture yet are skipped, as on the page.
  const media = (entry.media ?? []).filter((m) => m.src);
  if (media.length > 0) {
    lines.push("**Media.**");
    lines.push("");
    media.forEach((m) => lines.push(`- [${m.alt}](${m.src})`));
    lines.push("");
  }
  return lines;
}
