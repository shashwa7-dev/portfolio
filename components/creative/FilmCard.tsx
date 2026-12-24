import Image from "next/image";
import Link from "next/link";
import { filmDate } from "@/lib/creative";
import type { TFilm } from "@/lib/creative/types";
import styles from "./FilmCard.module.css";

/** A film on the Creative page: its poster over its title, all one link, on the film's yellow. */
export default function FilmCard({ film, first }: { film: TFilm; first?: boolean }) {
  return (
    <Link href={`/creative/${film.slug}`} className={styles.card}>
      <Image src={film.poster.src} alt="" width={film.poster.width} height={film.poster.height} sizes="(max-width: 1080px) 100vw, 1016px" preload={first} className={styles.poster} />
      <span className={styles.words}>
        <span>
          <span className={styles.title}>{film.title}</span>
          <span className="type-body mt-1.5 block">{film.line}</span>
        </span>
        <span className="type-meta shrink-0">Film {film.number} · {filmDate(film, "short")}</span>
      </span>
    </Link>
  );
}
