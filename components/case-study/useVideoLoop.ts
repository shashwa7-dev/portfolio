"use client";

import { useEffect, useRef, useState, type RefObject } from "react";

/**
 * Loops every `<video>` inside `frameRef` while at least half of the frame is
 * on screen. Each video runs at its own full length: nothing here seeks or
 * keeps two of them in step.
 *
 * Under reduced motion nothing starts on its own, but the button still works,
 * because then the visitor asked for it. A pause they chose outlives scrolling
 * away and back.
 */
export function useVideoLoop<T extends HTMLElement>(): {
  frameRef: RefObject<T | null>;
  playing: boolean;
  toggle: () => void;
} {
  const frameRef = useRef<T>(null);
  /** What the visitor last chose with the button; null until they use it. */
  const choice = useRef<"play" | "pause" | null>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;

    const videos = [...frame.querySelectorAll("video")];
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;

    const update = () => {
      const wanted = choice.current ? choice.current === "play" : !motion.matches;
      for (const video of videos) {
        if (visible && wanted) void video.play().catch(() => {});
        else video.pause();
      }
    };
    const sync = () => setPlaying(videos.some((video) => !video.paused));

    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.intersectionRatio >= 0.5;
        update();
      },
      // 0 as well: played by hand while mostly off screen, a video would
      // otherwise leave the screen without crossing 0.5, and keep playing.
      { threshold: [0, 0.5] }
    );
    observer.observe(frame);
    motion.addEventListener("change", update);
    for (const video of videos) {
      video.addEventListener("play", sync);
      video.addEventListener("pause", sync);
    }

    return () => {
      observer.disconnect();
      motion.removeEventListener("change", update);
      for (const video of videos) {
        video.removeEventListener("play", sync);
        video.removeEventListener("pause", sync);
        video.pause();
      }
    };
  }, []);

  function toggle() {
    const videos = [...(frameRef.current?.querySelectorAll("video") ?? [])];
    choice.current = videos.some((video) => !video.paused) ? "pause" : "play";
    for (const video of videos) {
      if (choice.current === "play") void video.play().catch(() => {});
      else video.pause();
    }
  }

  return { frameRef, playing, toggle };
}
