"use client";

import Image from "next/image";
import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import type { TSoundBar } from "@/lib/creative";
import type { TSong } from "@/lib/creative/types";
import { cn } from "@/lib/utils";
import Shot from "./Shot";
import styles from "./Creative.module.css";

const tint = (song?: TSong) => ({ "--tint": song?.tint }) as CSSProperties;
/** How far a finger must go sideways to turn to the next song (px). */
const SWIPE = 40;

/**
 * The songs one at a time: one picture, one feeling, and the same picture out
 * of focus behind them, as a slight tint. The film's own sound is the control: drag across
 * it and the room follows. It is a plain range input, so the arrow keys step
 * through the songs; a sideways swipe on the picture does too. Without
 * JavaScript every song is simply listed.
 */
export default function SongRoom({ songs, bars, label }: { songs: TSong[]; bars: TSoundBar[]; label: string }) {
  const [bar, setBar] = useState(0);
  const from = useRef<number | null>(null);
  const starts = songs.map((_, i) => Math.max(0, bars.findIndex((b) => b.song === i + 1)));
  /** A stretch with no song still belongs to the one before it. */
  const at = starts.reduce((last, start, i) => (start <= bar ? i : last), 0);
  const go = (i: number) => setBar(starts[Math.min(Math.max(i, 0), songs.length - 1)]);

  function onKeyDown(e: KeyboardEvent) {
    const to = { ArrowLeft: at - 1, ArrowDown: at - 1, ArrowRight: at + 1, ArrowUp: at + 1, Home: 0, End: songs.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    go(to);
  }

  function onPointerUp(e: PointerEvent) {
    const moved = from.current === null ? 0 : e.clientX - from.current;
    from.current = null;
    if (Math.abs(moved) > SWIPE) go(moved < 0 ? at + 1 : at - 1);
  }

  const { feeling, song, at: time } = songs[at];
  return (
    <>
      <div className={styles.walls} aria-hidden>
        {songs.map((s, i) => (
          <div key={s.at} data-on={i === at || undefined} style={tint(s)}>
            <Image src={s.shot.src} alt="" width={128} height={54} />
          </div>
        ))}
      </div>
      <div className={styles.inner}>
        <ol
          className={styles.stage}
          onPointerDown={(e) => { from.current = e.pointerType === "touch" ? e.clientX : null; }}
          onPointerUp={onPointerUp}
          onPointerCancel={() => { from.current = null; }}
        >
          {songs.map((s, i) => (
            <li key={s.at} data-on={i === at || undefined} style={tint(s)}>
              <Shot shot={s.shot} whole={s.whole} sizes="(max-width: 1080px) 100vw, 1016px" />
              <div className={styles.words}>
                <h3 className={cn("type-item", styles.feeling)}>{s.feeling}</h3>
                <div>
                  <p className="type-item flex items-baseline gap-3">
                    {s.song}
                    <span className="type-meta">{s.at}</span>
                  </p>
                  <p className="type-body mt-1.5 text-pretty">{s.line}</p>
                </div>
              </div>
            </li>
          ))}
        </ol>
        <div className={styles.sound}>
          <svg viewBox="0 0 1000 96" preserveAspectRatio="none" role="img" aria-label={label}>
            {bars.map((b, i) => {
              const height = b.height * 0.96;
              return (
                <rect
                  key={i}
                  x={((i * 1000) / bars.length).toFixed(1)}
                  y={(48 - height / 2).toFixed(1)}
                  width={2.58}
                  height={height.toFixed(1)}
                  data-state={b.state}
                  data-on={(i >= starts[at] && i < (starts[at + 1] ?? bars.length)) || undefined}
                  style={tint(songs[b.song - 1])}
                />
              );
            })}
          </svg>
          <input
            type="range"
            min={0}
            max={bars.length - 1}
            value={bar}
            aria-label="Move through the film’s sound"
            aria-valuetext={`${feeling}: ${song}, ${time}`}
            onChange={(e) => setBar(Number(e.target.value))}
            onKeyDown={onKeyDown}
          />
          <i style={{ left: `${(bar * 100) / (bars.length - 1)}%` }} aria-hidden />
        </div>
        <p className={`type-small ${styles.hint}`}>Drag across the film</p>
      </div>
    </>
  );
}
