"use client";

import { Pause, Play } from "@phosphor-icons/react/ssr";
import { useEffect, useRef, useState } from "react";

export default function WorkPreviewVideo({
  src,
  poster,
  title,
}: {
  src: string;
  poster: string;
  title: string;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const pausedByUser = useRef(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    const updatePlayback = () => {
      if (visible && !motion.matches && !pausedByUser.current) {
        void video.play().catch(() => {});
      } else {
        video.pause();
      }
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.intersectionRatio >= 0.5;
        updatePlayback();
      },
      { threshold: 0.5 },
    );

    observer.observe(video);
    motion.addEventListener("change", updatePlayback);
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", updatePlayback);
      video.pause();
    };
  }, []);

  function togglePlayback() {
    const video = videoRef.current;
    if (!video) return;

    pausedByUser.current = !video.paused;
    if (pausedByUser.current) video.pause();
    else void video.play().catch(() => {});
  }

  const Icon = playing ? Pause : Play;
  return (
    <>
      <video
        ref={videoRef}
        className="home-work-video block aspect-video w-full rounded-lg object-cover"
        src={src}
        poster={poster}
        aria-hidden
        preload="none"
        loop
        playsInline
        muted
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />
      <button
        type="button"
        className="absolute bottom-2 left-2 z-10 grid size-7 place-items-center rounded-full bg-black/60 text-white hover:bg-black/80 focus-visible:outline-2 focus-visible:outline-signal"
        aria-label={`${playing ? "Pause" : "Play"} ${title} preview`}
        onClick={togglePlayback}
      >
        <Icon aria-hidden weight="fill" className="size-3.5" />
      </button>
    </>
  );
}
