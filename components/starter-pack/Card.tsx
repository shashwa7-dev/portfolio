import type { CSSProperties, Ref } from "react";
import { SOCIAL_ICONS } from "@/components/common/socialIcons";
import { shippedCount, starterPack } from "@/lib/starter-pack/config";
import { FOIL_LAYER, GLINT_LAYER } from "@/lib/starter-pack/holo";
import { FIGURE, WINDOW } from "@/lib/starter-pack/layout";
import { socialLinks } from "@/lib/siteLinks";
import s from "./StarterPack.module.css";

/** The sharp figure and its frosted copies share one box, so they line up. */
const FIGURE_BOX: CSSProperties = { left: FIGURE.x, width: FIGURE.w, height: FIGURE.h };
const FOIL_BOX: CSSProperties = { left: FOIL_LAYER.x, top: FOIL_LAYER.y, width: FOIL_LAYER.w, height: FOIL_LAYER.h };
/** Bottom to top: the heavy blur, the frost, the light blur; the sharp figure goes over them. */
const BLUR_BANDS = [
  ["blurHeavy", starterPack.mascot.blurHeavy],
  ["blurFrost", starterPack.mascot.frost],
  ["blurLight", starterPack.mascot.blurLight],
] as const;

/**
 * The badge face. The figure runs the whole card and goes from sharp to
 * blurred toward the bottom (three pre-blurred copies in bands under the sharp
 * one, no live blur); the shipped button sits straight on the blur. The social
 * links are bare icons in the top-right corner (the hero has no social row:
 * the badge carries them on desktop). Over the figure's left edge, the strip is frosted holographic glass
 * with the name in the dot face; the simulation hook slides its `data-foil`
 * and `data-glint` layers with the swing and the mouse tilt (transforms only).
 * The bubbles (`data-ball`) drop into the window and rest on the panel; they
 * are a toy, not content, so the caption names them instead.
 * Specs: docs/superpowers/specs/2026-12-07-badge-holo-glass-design.md,
 * docs/superpowers/specs/2026-12-07-badge-panel-design.md
 */
export default function Card({
  tiltRef,
  ballsRef,
  shipped,
  onToggle,
}: {
  tiltRef: Ref<HTMLElement>;
  ballsRef: Ref<HTMLDivElement>;
  shipped: boolean;
  onToggle: () => void;
}) {
  const c = starterPack;
  return (
    <figure ref={tiltRef} className={s.card}>
      <figcaption className={s.srOnly}>
        {`${c.title}: a badge of Shashwat. Shipped: ${c.bubbles.map((b) => b.name).join(", ")}.`}
      </figcaption>
      {/* A couple of millimetres of board, not a thick slab. */}
      {[1.5, 3].map((d) => (
        <div key={d} className={s.board} style={{ transform: `translateZ(-${d}px)` }} />
      ))}
      <div className={s.face}>
        <span className={s.hole} />
        <div className={s.figureLayer}>
          {/* The progressive blur: each copy blurrier than the one above it, in bands down the card. */}
          {BLUR_BANDS.map(([band, src]) => (
            <div key={band} className={s[band]} aria-hidden>
              {/* eslint-disable-next-line @next/next/no-img-element -- pre-blurred WebP, placed in card units like the figure */}
              <img className={s.figure} style={FIGURE_BOX} src={src} alt="" draggable={false} loading="lazy" decoding="async" />
            </div>
          ))}
          <div className={s.sharp}>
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
          <span className={s.veil} />
          <span className={s.grain} />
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
          <div className={s.balls} ref={ballsRef} style={{ height: WINDOW.h }} aria-hidden>
            {c.bubbles.map((b) => (
              <span key={b.id} className={s.ball} data-ball={b.id} style={{ width: b.r * 2, height: b.r * 2 }}>
                <span
                  className={s.tex}
                  style={{
                    background: `${b.bg} url(${b.src}) center / ${b.fit === "contain" ? "78%" : "cover"} no-repeat`,
                  }}
                />
                <span className={s.shine} />
              </span>
            ))}
          </div>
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
          <div className={s.panel}>
            <button
              type="button"
              className={s.cta}
              data-tray-button
              aria-pressed={shipped}
              aria-label="Show what I shipped"
              onClick={onToggle}
            >
              <svg className={s.icon} viewBox="0 0 24 24" aria-hidden>
                <circle cx="8.5" cy="14.5" r="5.5" />
                <circle cx="16.5" cy="8" r="4" />
                <circle cx="17.5" cy="17.5" r="3" />
              </svg>
              <span className={s.ctaText} aria-hidden>
                {shipped ? "Hide" : "Shipped"}
              </span>
              <span className={s.ctaCount} aria-hidden>
                {shippedCount()}
              </span>
            </button>
          </div>
        </div>
      </div>
    </figure>
  );
}
