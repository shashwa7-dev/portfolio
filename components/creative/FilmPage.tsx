import type { ReactNode } from "react";
import Image from "next/image";
import CompareFrame from "@/components/case-study/CompareFrame";
import Breadcrumbs from "@/components/layout/Breadcrumbs";
import { filmDate, runtime, soundBars } from "@/lib/creative";
import type { TFilm, TFilmSection } from "@/lib/creative/types";
import { cn } from "@/lib/utils";
import styles from "./Creative.module.css";
import FilmVideo from "./FilmVideo";
import PaintClose from "./PaintClose";
import QuietDrawing from "./QuietDrawing";
import Shot from "./Shot";
import SongRoom from "./SongRoom";

const HALF = "(max-width: 760px) 100vw, 500px";

/** A film's page, drawn from its record in `lib/creative/`. */
export default function FilmPage({ film }: { film: TFilm }) {
  const { minutes, seconds, youtubeId } = film.video;
  return (
    <main className={styles.film}>
      <header className={cn("dark text-foreground", styles.hero)}>
        <Breadcrumbs className={styles.inner} trail={[{ name: "Creative", path: "creative" }, { name: film.title, path: `creative/${film.slug}` }]} />
        <div className={styles.inner}>
          <p className="type-meta text-muted-foreground">
            Film {film.number} · {filmDate(film)} · {film.minutesToRead} min read
          </p>
          <h1 className={cn("type-page mt-5", styles.title)}>{film.title}</h1>
          <p className={styles.ask}>{film.ask}</p>
          <p className={cn("text-muted-foreground", styles.lede)}>{film.lede}</p>
          <FilmVideo id={youtubeId} title={film.title} runtime={runtime(film)} spoken={`${minutes} minutes ${seconds} seconds`}>
            <Image src={film.poster.src} alt={film.poster.alt} width={film.poster.width} height={film.poster.height} sizes="(max-width: 1080px) 100vw, 1016px" preload />
          </FilmVideo>
          <noscript>
            <p className="type-small mt-3">
              <a href={`https://www.youtube.com/watch?v=${youtubeId}`} className="underline underline-offset-4">Watch it on YouTube</a>
            </p>
          </noscript>
        </div>
      </header>
      {film.sections.map((section) => (
        <FilmSection key={section.title} section={section} />
      ))}
      <PaintClose line={film.close} credit={film.credit} />
    </main>
  );
}

function FilmSection({ section }: { section: TFilmSection }) {
  switch (section.kind) {
    case "album":
      return (
        <Frame title={section.title}>
          <p className={styles.lead}>{italics(section.lead)}</p>
          <p className={styles.text}>{section.text}</p>
          <figure>
            <div className={styles.four}>
              {section.shots.map((shot) => <Shot key={shot.src} shot={shot} sizes="(max-width: 760px) 50vw, 250px" />)}
            </div>
            <Caption>{section.caption}</Caption>
          </figure>
        </Frame>
      );
    case "people":
      return (
        <Frame title={section.title}>
          <div className={styles.lone}>
            <Shot shot={section.lead.shot} sizes="(max-width: 760px) 100vw, 560px" />
            <div>
              <h3 className={cn("type-item", styles.name)}>{section.lead.name}</h3>
              {section.lead.lines.map((line, i) => <p key={line} className={i === 0 ? styles.lead : styles.text}>{line}</p>)}
            </div>
          </div>
          <p className={styles.say}>{section.say}</p>
          <div className={styles.duo}>
            {section.pair.map((person) => (
              <div key={person.name}>
                <Shot shot={person.shot} sizes={HALF} />
                <p className={cn("type-small text-muted-foreground", styles.influence)} data-side={person.side}>{person.label}</p>
                <h3 className={cn("type-item", styles.name)}>{person.name}</h3>
                <p className={styles.text}>{person.text}</p>
              </div>
            ))}
          </div>
        </Frame>
      );
    case "songs":
      return (
        <section className={cn(styles.section, styles.room)}>
          <div className={styles.inner}>
            <Heading>{section.title}</Heading>
            <p className={styles.text}>{section.text}</p>
          </div>
          <SongRoom songs={section.songs} bars={soundBars(section.sound)} label={section.soundLabel} />
        </section>
      );
    case "quiet":
      return (
        <Frame title={section.title}>
          <p className={styles.text}>{section.text}</p>
          <dl className={styles.rules}>
            {section.rules.map((rule) => (
              <div key={rule.name}>
                <QuietDrawing how={rule.how} />
                <dt>{rule.name}, <span className="text-muted-foreground">{rule.why}</span></dt>
                <dd className={cn("mt-3", styles.text)}>{rule.text}</dd>
              </div>
            ))}
          </dl>
        </Frame>
      );
    case "yellow":
      return (
        <section className={styles.sun}>
          <div className={styles.inner}>
            <Heading>{section.title}</Heading>
            <p className={styles.say}>{section.say}</p>
            <div className={styles.offer}>
              <div>
                <p className={styles.lead}>{section.lead}</p>
                <p className={styles.text}>{section.text}</p>
              </div>
              <Shot shot={section.shot} sizes="(max-width: 760px) 100vw, 560px" />
            </div>
          </div>
        </section>
      );
    case "strip":
      return (
        <Frame title={section.title}>
          <p className={styles.text}>{section.text}</p>
          <Shot shot={section.strip} sizes="(max-width: 1080px) 100vw, 1016px" className={styles.strip} />
          <div className="type-meta mt-2.5 flex justify-between text-muted-foreground">
            {section.ends.map((end) => <span key={end}>{end}</span>)}
          </div>
          <ol className={styles.steps}>
            {section.steps.map((step) => (
              <li key={step.name}>
                <Shot shot={step.shot} sizes="(max-width: 760px) 100vw, 320px" />
                <h3 className="type-item mt-4.5">{step.name}</h3>
                <p className="type-body mt-1.5 text-pretty">{step.text}</p>
              </li>
            ))}
          </ol>
        </Frame>
      );
    case "pair":
      return (
        <Frame title={section.title}>
          <p className={styles.text}>{section.text}</p>
          <div className={styles.pair}>
            {section.shots.map((shot) => (
              <figure key={shot.src}>
                <Shot shot={shot} sizes={HALF} />
                <Caption>{shot.caption}</Caption>
              </figure>
            ))}
          </div>
        </Frame>
      );
    case "made": {
      const { title, left, right } = section.compare;
      const media = (shot: typeof left) => <Image src={shot.src} alt={shot.alt} fill sizes="(max-width: 1080px) 100vw, 1016px" className="object-cover" />;
      return (
        <Frame title={section.title}>
          <div className={styles.made}>
            <p className={styles.text}>{section.text}</p>
            <ul className={styles.facts}>
              {section.facts.map((fact) => (
                <li key={fact.label}>
                  <span className="type-number block">{fact.value}</span>
                  <span className="type-small mt-1.5 block text-muted-foreground">{fact.label}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className={styles.compare}>
            <CompareFrame
              title={title}
              left={{ label: left.label, screen: "dark", media: media(left) }}
              right={{ label: right.label, screen: "dark", media: media(right) }}
              shape={right}
            />
          </div>
        </Frame>
      );
    }
  }
}

/** "a *title* like this" with the title in italics. */
function italics(text: string): ReactNode[] {
  return text.split("*").map((part, i) => (i % 2 ? <em key={part}>{part}</em> : part));
}

function Frame({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className={styles.section}>
      <div className={styles.inner}>
        <Heading>{title}</Heading>
        {children}
      </div>
    </section>
  );
}

function Heading({ children }: { children: ReactNode }) {
  return <h2 className={cn("type-section", styles.heading)}>{children}</h2>;
}

function Caption({ children }: { children: ReactNode }) {
  return <figcaption className="type-small mt-3 text-muted-foreground">{children}</figcaption>;
}
