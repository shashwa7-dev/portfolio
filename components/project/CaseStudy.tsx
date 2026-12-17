import Link from "next/link";
import Image from "next/image";
import { MetaLine, MetaLink } from "@/components/common/MetaLine";
import { ActiveBadge } from "@/components/common/ActiveBadge";
import BuiltWith from "@/components/common/BuiltWith";
import type { StackName } from "@/components/common/StackIcon";
import Container from "@/components/layout/Container";
import TweetEmbed from "./TweetEmbed";
import ProjectMedia from "@/components/project/ProjectMedia";

export type CaseStudySection = { heading: string; body: string | string[]; detail?: React.ReactNode };

type Props = {
  title: string;
  lede?: string;
  /** Work projects: the org, linked to its page. */
  org?: { name: string; href: string; logo: string };
  /** Side projects: the role, in place of the org. */
  role?: string;
  date?: string;
  isActive?: boolean;
  links: { label: string; href: string }[];
  media: { thumbnail: string; preview?: string };
  sections: CaseStudySection[];
  results?: { value: string; caption: string }[];
  /** Shown only when there are no sections and no results. */
  longDescription?: string;
  tweetUrl?: string;
  stack: StackName[];
};

const toList = (body: string | string[]) => (Array.isArray(body) ? body : body ? [body] : []);

/**
 * The one layout for a project page, shared by `/work/<org>/<project>` and
 * `/project/<slug>` so the two cannot drift apart: title, lede, one
 * meta line and stack, then the media and single-column sections. Its type
 * is the shared work styles ("Work pages" in globals.css).
 */
export default function CaseStudy({
  title,
  lede,
  org,
  role,
  date,
  isActive,
  links,
  media,
  sections,
  results,
  longDescription,
  tweetUrl,
  stack,
}: Props) {
  const filled = sections.map((s) => ({ ...s, lines: toList(s.body) })).filter((s) => s.lines.length > 0);
  const hasResults = !!results && results.length > 0;

  const meta = [
    org && (
      <Link key="org" href={org.href} className="group inline-flex items-center gap-1.5 text-foreground">
        <span className="relative h-4 w-4 shrink-0 overflow-hidden rounded-sm bg-elevated">
          <Image src={org.logo} alt="" fill sizes="16px" className="object-cover" />
        </span>
        <span className="underline decoration-border-strong underline-offset-4 transition-colors duration-fast ease-out group-hover:decoration-foreground">
          {org.name}
        </span>
      </Link>
    ),
    role && <span key="role">{role}</span>,
    date && <span key="date">{date}</span>,
    isActive && <ActiveBadge key="active" label="Active project" />,
    ...links.map((l) => <MetaLink key={l.label} href={l.href} label={l.label} />),
  ];

  return (
    <Container width="reading" className="space-y-12">
      <header className="space-y-after-heading">
        <h1 className="work-title">{title}</h1>
        {lede && <p className="text-reading text-muted-foreground">{lede}</p>}
        <MetaLine items={meta} />
        <BuiltWith stack={stack} />
      </header>

      <ProjectMedia thumbnail={media.thumbnail} preview={media.preview} title={title} />

      <div className="space-y-12">
        {filled.map((s) => (
          <section key={s.heading} className="space-y-after-heading">
            <h2 className="work-label">{s.heading}</h2>
            {s.lines.length > 1 ? (
              <ul className="space-y-1.5">
                {s.lines.map((line, i) => (
                  <li key={i} className="flex gap-2.5 text-reading text-foreground">
                    <span aria-hidden className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full bg-border-strong" />
                    {line}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-reading text-foreground">{s.lines[0]}</p>
            )}
            {s.detail}
          </section>
        ))}

        {hasResults && results && (
          <section className="space-y-after-heading">
            <h2 className="work-label">Results</h2>
            <div className="flex flex-wrap gap-x-10 gap-y-4">
              {results.map((r, i) => (
                <div key={i}>
                  <div className="text-xl font-normal tracking-tight text-foreground">{r.value}</div>
                  <div className="text-xs text-subtle">{r.caption}</div>
                </div>
              ))}
            </div>
          </section>
        )}

        {filled.length === 0 && !hasResults && longDescription && (
          <div className="space-y-paragraph">
            {longDescription.split("\n\n").map((p, i) => (
              <p key={i} className="text-reading text-muted-foreground">
                {p}
              </p>
            ))}
          </div>
        )}

        {tweetUrl && <TweetEmbed url={tweetUrl} />}
      </div>
    </Container>
  );
}
