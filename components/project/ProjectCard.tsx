import Image from "next/image";
import Link from "next/link";
import WorkPreviewVideo from "./WorkPreviewVideo";
import type { ProjectCardData } from "@/lib/projectCards";
import styles from "./ProjectCard.module.css";

export type ProjectCardProps = ProjectCardData & {
  /** `wide`: words beside the picture. `half`: two to a row. `third`: the small card, name only. */
  size?: "wide" | "half" | "third";
  /** One line under the name, from 521px. */
  description?: string;
  video?: string;
  /** The picture's rendered width, for next/image. */
  sizes?: string;
};

/**
 * The one project card: a surface in the project's colour, its name, then the
 * picture bleeding off the bottom right corner. The homepage, the org pages
 * and /projects all use it, so never draw a second one. The name is the link
 * and covers the whole card; a video's pause button sits above it.
 */
export default function ProjectCard({
  href,
  title,
  thumbnail,
  tone,
  marks,
  size = "third",
  description,
  video,
  sizes = "(max-width: 704px) 30vw, 204px",
}: ProjectCardProps) {
  return (
    <div className={styles.card} data-size={size} data-tone={tone}>
      <div className={styles.text}>
        <Link href={href}>{title}</Link>
        {description && <p>{description}</p>}
      </div>
      <div className={styles.shot}>
        {video ? (
          <WorkPreviewVideo src={video} poster={thumbnail} title={title} buttonClassName={styles.play} />
        ) : (
          <Image src={thumbnail} width={640} height={400} sizes={sizes} alt="" />
        )}
      </div>
      {marks && (
        <span aria-hidden className={styles.marks}>
          {marks.map((mark) => (
            <span key={mark} style={{ backgroundImage: `url(${mark})` }} />
          ))}
        </span>
      )}
    </div>
  );
}
