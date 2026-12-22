"use client";

import { Pause, Play } from "@phosphor-icons/react/ssr";
import { type CSSProperties, useEffect, useRef, useState } from "react";
import { releaseSound, takeSound } from "@/lib/soundFocus";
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

export default function SiteMusic({ onActivate }: { onActivate: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const host = useRef<HTMLDivElement>(null);
  const player = useRef<YouTubePlayer | null>(null);
  const [state, setState] = useState<"idle" | "loading" | "playing" | "paused" | "error">("idle");
  const [volumeStep, setVolumeStep] = useState(1);
  const volume = useRef(volumeLevels[1]);
  /** False once the timeline has taken the sound, until the next play. */
  const wanted = useRef(false);
  const active = state === "playing" || state === "loading";
  const label = `${active ? "Pause" : "Play"} ${track}`;

  useEffect(() => () => player.current?.destroy(), []);

  // The homepage timeline and this player take turns.
  useEffect(() => {
    if (!active) return;
    takeSound("dock", () => {
      wanted.current = false;
      player.current?.pause();
      setState("paused");
    });
    return () => releaseSound("dock");
  }, [active]);

  useEffect(() => {
    if (!open) return;
    const closeOutside = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (root.current?.contains(document.activeElement)) trigger.current?.focus();
      setOpen(false);
    };
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  useEffect(() => {
    if (state !== "loading") return;
    wanted.current = true;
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
          // A pause while it was still loading may land after YouTube has started it.
          onPlaying() {
            if (wanted.current) setState("playing");
            else player.current?.pause();
          },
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

  const Icon = active ? Pause : Play;
  const action = state === "error" ? "Retry music playback" : label;

  return (
    <div
      ref={root}
      className="site-music relative shrink-0 print:hidden"
      style={coverStyle}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") setOpen(true);
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === "mouse" && !root.current?.matches(":has(:focus-visible)")) setOpen(false);
      }}
    >
      <button
        ref={trigger}
        type="button"
        className="dock-btn"
        aria-label={action}
        aria-expanded={open}
        aria-controls="dock-player"
        onClick={() => {
          onActivate();
          setOpen(true);
          toggle();
        }}
      >
        <span className={styles.disc}>
          <Icon aria-hidden weight="fill" className="size-3.5" />
        </span>
      </button>
      <div id="dock-player" className={styles.panel} inert={!open}>
        <div className={styles.pill} data-show-video={state === "playing" ? "" : undefined}>
          <div ref={host} aria-hidden />
          <button type="button" className={styles.coverButton} aria-label={action} onClick={toggle}>
            <span className={styles.play}>
              <Icon aria-hidden weight="fill" className="size-3.5" />
            </span>
            <span className={styles.track}>
              <strong>{title}</strong>
              <small>{state === "error" ? "Unavailable · Retry" : artist}</small>
            </span>
          </button>
          {state === "error" && (
            <a
              href={`https://www.youtube.com/watch?v=${videoId}`}
              target="_blank"
              rel="noopener noreferrer"
              className="absolute top-2 left-2 rounded-full bg-black/75 px-2.5 py-2 text-xs text-white hover:underline"
            >
              Open on YouTube
            </a>
          )}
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
    </div>
  );
}
