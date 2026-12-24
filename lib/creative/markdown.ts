import { baseUrl } from "@/app/sitemap";
import { frontmatter } from "@/lib/markdownResponse";
import { runtime } from ".";
import type { TFilm, TFilmSection } from "./types";

/** A film's page as markdown, from the same record the page draws. */
export function filmMarkdown(film: TFilm): string {
  const head = frontmatter({
    title: film.title,
    description: film.line,
    date: film.date,
    url: `${baseUrl}creative/${film.slug}`,
    video: `https://www.youtube.com/watch?v=${film.video.youtubeId}`,
  });
  const parts = [
    `# ${film.title}`,
    `*${film.ask}*`,
    film.lede,
    `Watch it: https://www.youtube.com/watch?v=${film.video.youtubeId} (${runtime(film)})`,
    ...film.sections.flatMap((section) => [`## ${section.title}`, ...sectionLines(section)]),
    film.close,
    `*${film.credit}*`,
  ];
  return head + parts.join("\n\n") + "\n";
}

function sectionLines(section: TFilmSection): string[] {
  switch (section.kind) {
    case "album":
      return [section.lead, section.text];
    case "people":
      return [
        `### ${section.lead.name}`,
        ...section.lead.lines,
        section.say,
        ...section.pair.flatMap((p) => [`### ${p.name}`, `${p.label}. ${p.text}`]),
      ];
    case "songs":
      return [section.text, section.songs.map((s) => `- **${s.feeling}**: ${s.song} (${s.at}). ${s.line}`).join("\n")];
    case "quiet":
      return [section.text, section.rules.map((r) => `- **${r.name}, ${r.why}**: ${r.text}`).join("\n")];
    case "yellow":
      return [section.say, section.lead, section.text];
    case "strip":
      return [section.text, section.steps.map((s) => `- **${s.name}**: ${s.text}`).join("\n")];
    case "pair":
      return [section.text];
    case "made":
      return [section.text, section.facts.map((f) => `- ${f.value} ${f.label}`).join("\n")];
  }
}
