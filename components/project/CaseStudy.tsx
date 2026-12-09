import { Fragment } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, ArrowUpRight } from "@phosphor-icons/react/ssr";
import { ActiveBadge } from "@/components/common/ActiveBadge";
import StackIcon, { type StackName } from "@/components/common/StackIcon";
import Container from "@/components/layout/Container";
import ProjectMedia from "@/components/project/ProjectMedia";

export type CaseStudySection = { heading: string; body: string | string[] };

type Props = {
  back: { href: string; label: string };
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
 * `/project/<slug>` so the two cannot drift apart: back link, title, lede, one
 * meta line, the media, then single-column sections and the stack.
 */
export default function CaseStudy({
  back,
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
    ...links.map((l) => (
      <a
        key={l.label}
        href={l.href}
        target="_blank"
        rel="noopener noreferrer"
        className="group inline-flex items-center gap-0.5 text-foreground"
      >
        <span className="underline decoration-border-strong underline-offset-4 transition-colors duration-fast ease-out group-hover:decoration-foreground">
          {l.label}
        </span>
        <ArrowUpRight size={12} aria-hidden className="shrink-0" />
      </a>
    )),
  ].filter(Boolean);

  return (
    <Container width="reading" className="space-y-8">
      <Link href={back.href} className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" aria-hidden />
        <span>
          <span className="sr-only">Back to </span>
          {back.label}
        </span>
      </Link>

      <header className="space-y-4">
        <h1 className="text-[clamp(2.2rem,5vw,3rem)] font-medium leading-[1.03] tracking-tight">{title}</h1>
        {lede && <p className="text-lg text-muted-foreground">{lede}</p>}
        {meta.length > 0 && (
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground">
            {meta.map((item, i) => (
              <Fragment key={i}>
                {i > 0 && (
                  <span aria-hidden className="text-border-strong">
                    ·
                  </span>
                )}
                {item}
              </Fragment>
            ))}
          </div>
        )}
      </header>

      <ProjectMedia thumbnail={media.thumbnail} preview={media.preview} title={title} />

      <div className="space-y-9">
        {filled.map((s) => (
          <section key={s.heading} className="space-y-3">
            <h2 className="text-xl font-medium tracking-tight">{s.heading}</h2>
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
          <section className="space-y-3">
            <h2 className="text-xl font-medium tracking-tight">Results</h2>
            <div className="flex flex-wrap gap-x-10 gap-y-4">
              {results.map((r, i) => (
                <div key={i}>
                  <div className="text-2xl font-semibold text-foreground">{r.value}</div>
                  <div className="text-xs text-subtle">{r.caption}</div>
                </div>
              ))}
            </div>
          </section>
        )}

        {filled.length === 0 && !hasResults && longDescription && (
          <div className="space-y-4">
            {longDescription.split("\n\n").map((p, i) => (
              <p key={i} className="text-base text-muted-foreground">
                {p}
              </p>
            ))}
          </div>
        )}

        {stack.length > 0 && (
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <span className="font-label text-xs uppercase tracking-label text-subtle">Built with</span>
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
