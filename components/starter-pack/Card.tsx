import type { Ref } from "react";
import { shippedCount, starterPack } from "@/lib/starter-pack/config";
import s from "./StarterPack.module.css";

/**
 * The badge face: the side strip with the name and the count, and the
 * window with the figure, the bubbles over it and the one button above both.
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
        <div className={s.strip} aria-hidden>
          <span className={s.dot} />
          <span className={s.name}>
            {c.title}
            <i>.</i>
          </span>
          <span className={s.count}>{shippedCount()}</span>
        </div>
        <div className={s.win}>
          {/* eslint-disable-next-line @next/next/no-img-element -- inside a 3D layer, cropped by CSS; already sized WebP */}
          <img
            className={s.figure}
            src={c.mascot.src}
            alt={c.mascot.alt}
            width={c.mascot.width}
            height={c.mascot.height}
            draggable={false}
            loading="lazy"
            decoding="async"
          />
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
