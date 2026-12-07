import type { CSSProperties, Ref } from "react";
import { dotsPath, markMaskUrl } from "@/lib/brandBitmap";
import { shippedCount, starterPack } from "@/lib/starter-pack/config";
import { FOIL_LAYER, GLINT_LAYER, MARK } from "@/lib/starter-pack/holo";
import { FIGURE } from "@/lib/starter-pack/layout";
import s from "./StarterPack.module.css";

/** The sharp figure and its frosted copy share one box, so they line up. */
const FIGURE_BOX: CSSProperties = { left: FIGURE.x, width: FIGURE.w, height: FIGURE.h };
/** Both foils sit at the same strip coordinates: one transform moves them together. */
const FOIL_BOX: CSSProperties = { left: FOIL_LAYER.x, top: FOIL_LAYER.y, width: FOIL_LAYER.w, height: FOIL_LAYER.h };
const MARK_FOIL_BOX: CSSProperties = { ...FOIL_BOX, left: FOIL_LAYER.x - MARK.x, top: FOIL_LAYER.y - MARK.y };
const MARK_MASK = markMaskUrl();
const MARK_FOIL: CSSProperties = { WebkitMask: `${MARK_MASK} center / 100% 100%`, mask: `${MARK_MASK} center / 100% 100%` };
const UNLIT_DOTS = dotsPath(".");

/**
 * The badge face: the figure runs the whole card; over its left edge, the
 * side strip is frosted holographic glass with the dot mark, the name and the
 * count; to its right, the window holds the bubbles and the one button.
 * The simulation hook slides every `data-foil` layer and the `data-glint`
 * layer with the badge's swing and the mouse tilt (transforms only).
 * The simulation hook finds the bubbles by `data-ball` and writes their
 * transforms and visibility; they are a toy, not content, so the caption
 * names them instead.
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
          <div className={s.type} style={{ paddingTop: MARK.y }}>
            <span className={s.mark} style={{ width: MARK.size, height: MARK.size }}>
              <svg viewBox="0 0 31 31" width={MARK.size} height={MARK.size}>
                <path d={UNLIT_DOTS} stroke="currentColor" strokeOpacity={0.1} strokeWidth={0.8} strokeLinecap="round" />
              </svg>
              <span className={s.markFoil} style={MARK_FOIL}>
                <span className={s.foilDeep} style={MARK_FOIL_BOX} data-foil />
              </span>
            </span>
            <span className={s.name}>
              {c.title}
              <i>.</i>
            </span>
            <span className={s.count}>{shippedCount()}</span>
          </div>
        </div>
        <div className={s.win}>
          <div className={s.balls} ref={ballsRef} aria-hidden>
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
          <button
            type="button"
            className={s.button}
            data-tray-button
            aria-pressed={shipped}
            aria-label="Show what I shipped"
            onClick={onToggle}
          >
            <span className={s.buttonDot} />
          </button>
        </div>
      </div>
    </figure>
  );
}
