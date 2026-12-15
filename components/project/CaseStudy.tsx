import Link from "next/link";
import Image from "next/image";
import { MetaLine, MetaLink } from "@/components/common/MetaLine";
import { ActiveBadge } from "@/components/common/ActiveBadge";
import StackIcon, { type StackName } from "@/components/common/StackIcon";
import Container from "@/components/layout/Container";
import ProjectMedia from "@/components/project/ProjectMedia";

export type CaseStudySection = { heading: string; body: string | string[] };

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
  stack: StackName[];
};

const toList = (body: string | string[]) => (Array.isArray(body) ? body : body ? [body] : []);

/**
 * The one layout for a project page, shared by `/work/<org>/<project>` and
 * `/project/<slug>` so the two cannot drift apart: title, lede, one
 * meta line, the media, then single-column sections and the stack.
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
  stack,
}: Props) {
  const filled = sections.map((s) => ({ heading: s.heading, lines: toList(s.body) })).filter((s) => s.lines.length > 0);
  const hasResults = !!results && results.length > 0;

  const meta = [
    org && (
      <Link key="org" href={org.href} className="group inline-flex items-center gap-1.5 text-foreground">
        {/* Logos stay in colour; only thumbnails are greyscale. */}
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
    <Container width="reading" className="space-y-heading">
      <header className="space-y-entry">
        <h1 className="text-lg font-semibold">{title}</h1>
        {lede && <p className="text-base text-muted-foreground">{lede}</p>}
        <MetaLine items={meta} />
      </header>

      <ProjectMedia thumbnail={media.thumbnail} preview={media.preview} title={title} />

      <div className="space-y-section">
        {filled.map((s) => (
          <section key={s.heading} className="space-y-3">
            <h2 className="font-sans text-base font-semibold">{s.heading}</h2>
            {s.lines.length > 1 ? (
              <ul className="space-y-1.5">
                {s.lines.map((line, i) => (
                  <li key={i} className="flex gap-2.5 text-base text-muted-foreground">
                    <span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-muted-foreground" />
                    {line}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="max-w-[62ch] text-base text-muted-foreground">{s.lines[0]}</p>
            )}
          </section>
        ))}

        {hasResults && results && (
          <section className="space-y-heading">
            <h2 className="font-sans text-base font-semibold">Results</h2>
            <div className="flex flex-wrap gap-x-10 gap-y-4">
              {results.map((r, i) => (
                <div key={i}>
                  <div className="text-lg font-semibold text-foreground">{r.value}</div>
                  <div className="text-xs text-subtle">{r.caption}</div>
                </div>
              ))}
            </div>
          </section>
        )}

        {filled.length === 0 && !hasResults && longDescription && (
          <div className="space-y-entry">
            {longDescription.split("\n\n").map((p, i) => (
              <p key={i} className="text-base text-muted-foreground">
                {p}
              </p>
            ))}
          </div>
        )}

        {stack.length > 0 && (
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <span className="font-sans text-xs text-subtle">Built with</span>
            {/* Marks only, each named by a tooltip (and by its aria-label for screen readers). */}
            <div className="flex flex-wrap items-center gap-3">
              {stack.map((t) => (
                <StackIcon key={t} name={t} size={18} showLabel={false} showTooltip />
              ))}
            </div>
          </div>
        )}
      </div>
    </Container>
  );
}
