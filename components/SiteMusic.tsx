"use client";

import { type CSSProperties, useEffect, useRef, useState } from "react";
import { createPlayer, primeYouTube, type YouTubePlayer } from "./common/youtube";

import styles from "./SiteMusic.module.css";

const videoId = "-5slZHLSnow";
const title = "Everybody Dies";
const artist = "J. Cole";
const track = `${title} — ${artist}`;
const volumeLevels = [25, 50, 100];
const ticks = Array.from({ length: 13 }, (_, index) => index);
const coverStyle = {
  "--music-cover": `url(https://i.ytimg.com/vi/${videoId}/mqdefault.jpg)`,
} as CSSProperties;

export default function SiteMusic() {
  const host = useRef<HTMLDivElement>(null);
  const player = useRef<YouTubePlayer | null>(null);
  const [state, setState] = useState<"idle" | "loading" | "playing" | "paused" | "error">("idle");
  const [volumeStep, setVolumeStep] = useState(1);
  const volume = useRef(volumeLevels[1]);
  const active = state === "playing" || state === "loading";
  const label = `${active ? "Pause" : "Play"} ${track}`;

  useEffect(() => () => player.current?.destroy(), []);

  useEffect(() => {
    if (state !== "loading") return;
    let cancelled = false;
    function fail() {
      player.current?.destroy();
      player.current = null;
      setState("error");
    }
    const timeout = window.setTimeout(fail, 15000);
    if (player.current) {
      player.current.play();
    } else {
      primeYouTube(8000).then(() => {
        if (cancelled || !host.current) return;
        player.current = createPlayer(host.current, { videoId, title: track }, {
          onReady() {
            player.current?.setVolume(volume.current);
            player.current?.play();
          },
          onPlaying() { setState("playing"); },
          onEnded() { player.current?.play(); },
          onError: fail,
        });
      }).catch(() => {
        if (!cancelled) fail();
      });
    }
    return () => {
      cancelled = true;
      window.clearTimeout(timeout);
    };
  }, [state]);

  function toggle() {
    if (state === "loading") {
      player.current?.destroy();
      player.current = null;
      setState("idle");
    } else if (state === "playing") {
      player.current?.pause();
      setState("paused");
    } else {
      setState("loading");
    }
  }

  return (
    <div className="site-music fixed top-[calc(1rem+env(safe-area-inset-top))] z-40 print:hidden">
      <div
        className={styles.pill}
        style={coverStyle}
        data-show-video={state === "playing" ? "" : undefined}
        data-playing={state === "playing" ? "" : undefined}
      >
        <div ref={host} aria-hidden />
        <button
          type="button"
          className={styles.coverButton}
          aria-label={state === "error" ? "Retry music playback" : label}
          title={state === "error" ? "Music unavailable. Try again" : undefined}
          onClick={(event) => {
            if (window.matchMedia("(hover: none)").matches) event.currentTarget.focus();
            toggle();
          }}
        >
          <span className={styles.play} aria-hidden>
            <svg viewBox="0 0 16 16">
              {active ? (
                <path d="M3 3h3v10H3zm7 0h3v10h-3z" />
              ) : (
                <path d="M4 2.8a.8.8 0 0 1 1.2-.7l8 5.1a.9.9 0 0 1 0 1.6l-8 5.1a.8.8 0 0 1-1.2-.7z" />
              )}
            </svg>
          </span>
          <span className={styles.track}>
            <strong>{title}</strong>
            <small>{artist}</small>
          </span>
        </button>
        <label className={styles.volumeControl} data-stop={volumeStep}>
          <span className={styles.volumeRuler}>
            <span className={styles.volumeTicks} aria-hidden>
              {ticks.map((tick) => <i key={tick} />)}
            </span>
            <input
              type="range"
              min={0}
              max={volumeLevels.length - 1}
              step={1}
              value={volumeStep}
              aria-label="Playback volume"
              aria-valuetext={`${volumeLevels[volumeStep]} percent`}
              onChange={(event) => {
                const step = event.currentTarget.valueAsNumber;
                volume.current = volumeLevels[step];
                setVolumeStep(step);
                player.current?.setVolume(volume.current);
              }}
            />
          </span>
          <span className={styles.volumeValue} aria-hidden>{volumeLevels[volumeStep]}%</span>
        </label>
      </div>
    </div>
  );
}
