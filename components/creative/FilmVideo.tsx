"use client";

import { useState, type ReactNode } from "react";
import { Play } from "@phosphor-icons/react/ssr";
import styles from "./Creative.module.css";

/**
 * The poster until it is clicked, then YouTube's player. Nothing is asked of
 * YouTube before the click. The referrer policy matters: without a referrer
 * the player refuses with error 153.
 */
export default function FilmVideo({ id, title, runtime, spoken, children }: {
  id: string;
  title: string;
  runtime: string;
  spoken: string;
  children: ReactNode;
}) {
  const [playing, setPlaying] = useState(false);
  return (
    <div className={styles.video}>
      {playing ? (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`}
          title={`${title}, animated short film`}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
          // The button that had focus is gone, so the player takes it.
          ref={(frame) => frame?.focus()}
        />
      ) : (
        <>
          {children}
          <button type="button" className={styles.play} onClick={() => setPlaying(true)} aria-label={`Play the film, ${spoken}`}>
            <span className={styles.pill}>
              <Play weight="fill" size={16} aria-hidden />
              Play · {runtime}
            </span>
          </button>
        </>
      )}
    </div>
  );
}
