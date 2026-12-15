"use client";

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

  return (
    <button
      type="button"
      className="home-work-video block w-full focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-signal"
      aria-label={`${playing ? "Pause" : "Play"} ${title} preview`}
      onClick={togglePlayback}
    >
      <video
        ref={videoRef}
        className="block aspect-video w-full rounded-lg object-cover"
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
    </button>
  );
}
