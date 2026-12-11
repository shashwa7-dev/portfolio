import type { CSSProperties, Ref } from "react";
import { SOCIAL_ICONS } from "@/components/common/socialIcons";
import { starterPack } from "@/lib/starter-pack/config";
import { FOIL_LAYER, GLINT_LAYER } from "@/lib/starter-pack/holo";
import { FIGURE } from "@/lib/starter-pack/layout";
import { socialLinks } from "@/lib/siteLinks";
import s from "./StarterPack.module.css";

/** The sharp figure and the strip's frosted copy share one box, so they line up. */
const FIGURE_BOX: CSSProperties = { left: FIGURE.x, width: FIGURE.w, height: FIGURE.h };
const FOIL_BOX: CSSProperties = { left: FOIL_LAYER.x, top: FOIL_LAYER.y, width: FOIL_LAYER.w, height: FOIL_LAYER.h };

/**
 * The badge face: his figure runs the whole card, sharp. The social links are
 * paper-white icons on small chips in the top-right corner (the hero has no
 * social row: the badge carries them on desktop). Over the figure's left edge,
 * the strip is frosted holographic glass with the name in the dot face; the
 * simulation hook slides its `data-foil` and `data-glint` layers with the
 * swing and the mouse tilt (transforms only).
 * Specs: docs/superpowers/specs/2026-12-07-badge-holo-glass-design.md,
 * docs/superpowers/specs/2026-12-07-badge-panel-design.md
 */
export default function Card({ tiltRef }: { tiltRef: Ref<HTMLElement> }) {
  const c = starterPack;
  return (
    <figure ref={tiltRef} className={s.card}>
      <figcaption className={s.srOnly}>{`${c.title}: a badge of Shashwat.`}</figcaption>
      {/* A couple of millimetres of board, not a thick slab. */}
      {[1.5, 3].map((d) => (
        <div key={d} className={s.board} style={{ transform: `translateZ(-${d}px)` }} />
      ))}
      <div className={s.face}>
        <span className={s.hole} />
        <div className={s.figureLayer}>
          {/* eslint-disable-next-line @next/next/no-img-element -- inside a 3D layer, cropped by CSS; already sized WebP */}
          <img
            className={s.figure}
            style={FIGURE_BOX}
            src={c.mascot.src}
            alt={c.mascot.alt}
            width={c.mascot.width}
            height={c.mascot.height}
            draggable={false}
            loading="lazy"
            decoding="async"
          />
        </div>
        <div className={s.strip} aria-hidden>
          {/* eslint-disable-next-line @next/next/no-img-element -- pre-blurred WebP, placed in card units like the figure */}
          <img className={s.frost} style={FIGURE_BOX} src={c.mascot.frost} alt="" draggable={false} loading="lazy" decoding="async" />
          <span className={s.tint} />
          <span className={s.foil} style={FOIL_BOX} data-foil />
          <span className={s.glint} style={{ left: GLINT_LAYER.x, width: GLINT_LAYER.w }} data-glint />
          <span className={s.name}>
            {c.title}
            <i>.</i>
          </span>
        </div>
        <div className={s.win}>
          {/* The hook skips presses on these (`data-card-link`), so a click never grabs the badge. */}
          <ul className={s.socials}>
            {socialLinks.map(({ name, href }) => {
              const Icon = SOCIAL_ICONS[name];
              return (
                <li key={name}>
                  <a className={s.social} href={href} target="_blank" rel="noopener noreferrer" title={name} aria-label={name} data-card-link>
                    <Icon aria-hidden size={24} weight="bold" />
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </figure>
  );
}
