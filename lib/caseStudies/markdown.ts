import { baseUrl } from "@/app/sitemap";
import { frontmatter } from "@/lib/markdownResponse";
import { formatPeriod } from "@/lib/tenure";
import type { TOrganization } from "@/lib/workData";
import { getOrgStory, nextCaseStudy, studiesFor } from "./index";
import type { TCaseStudy, TClip, TCompare, TOrgStory, TStudyBlock } from "./types";

/**
 * Markdown renditions of the case studies and their org page, for agents that
 * ask for `text/markdown`. Built from the same records the pages render.
 */

/** Site paths start with a slash and `baseUrl` ends in one. */
const abs = (path: string) => `${baseUrl}${path.replace(/^\//, "")}`;
const studyUrl = (study: TCaseStudy) => abs(`/work/${study.org}/${study.slug}`);

const compareLines = ({ title, left, right, caption }: TCompare) => [
  ...[left, right].map((side) => `- [${title} in ${side.label}](${side.video.src})`),
  "",
  caption,
];
const clipLines = (clips: TClip[]) => clips.map((c) => `- [${c.label}](${c.video.src.startsWith("/") ? abs(c.video.src) : c.video.src}): ${c.caption}`);

function blockLines(block: TStudyBlock): string[] {
  switch (block.kind) {
    case "heading":
      return [`## ${block.text}`];
    case "text":
      return [block.text];
    case "compare-stills": {
      const { left, right, caption } = block.compare;
      return [...[left, right].flatMap(({ still }) => [`![${still.alt}](${abs(still.src)})`, ""]), caption];
    }
    case "clips":
      return clipLines(block.items);
    case "compare":
      return compareLines(block.compare);
    case "diagram":
      return [
        `**${block.title}**`,
        "",
        ...block.sides.map((s) => `- **${s.label}:** ${s.text}`),
        ...(block.shared ? ["", block.shared] : []),
      ];
    case "belief":
      return [`> ${block.text}`];
  }
}

export function studyMarkdown(study: TCaseStudy, orgName: string): string {
  const product = getOrgStory(study.org)?.products.find((p) => p.id === study.productId);
  const next = nextCaseStudy(study);
  const lines = [
    `# ${study.title}`,
    "",
    study.summary,
    "",
    ...study.body.flatMap((block) => [...blockLines(block), ""]),
    "---",
    "",
    `Next case study: [${next.title}](${studyUrl(next)})`,
    `All ${orgName} work: ${abs(`/work/${study.org}`)}`,
    "",
  ];
  return (
    frontmatter({
      title: study.title,
      url: studyUrl(study),
      product: product?.name,
      date: study.date,
      kind: [study.kind, ...study.notes].join(" · "),
    }) + lines.join("\n")
  );
}

export function orgStoryMarkdown(org: TOrganization, story: TOrgStory): string {
  const lines = [
    `# ${org.name}`,
    "",
    `**Role:** ${org.role}`,
    `**Duration:** ${formatPeriod(org.period)}`,
    "",
    story.intro,
    "",
  ];
  for (const product of story.products) {
    lines.push(`## ${product.name}`, "");
    lines.push(product.link ? `*${product.date}* · [Live](${product.link})` : `*${product.date}*`, "");
    lines.push(product.blurb, "");
    if (product.demo) lines.push(...clipLines(product.demo), "");
    lines.push("### Case studies", "");
    for (const study of studiesFor(story.org, product.id)) {
      lines.push(`- [${study.title}](${studyUrl(study)}): ${study.summary}`);
    }
    lines.push("");
    for (const group of product.did) {
      lines.push(`### ${group.heading}`, "");
      for (const item of group.items) {
        const link = item.link ? ` [${item.link.label}](${abs(item.link.href)})` : "";
        lines.push(`- **${item.term}.** ${item.text}${link}`);
      }
      lines.push("");
    }
  }
  return lines.join("\n");
}
