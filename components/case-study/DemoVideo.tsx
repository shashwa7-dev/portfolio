"use client";

import type { TClip } from "@/lib/caseStudies/types";
import LoopVideo from "@/components/media/LoopVideo";
import VideoToggle from "@/components/media/VideoToggle";
import { useVideoLoop } from "@/components/media/useVideoLoop";

/** One captioned product recording, looping while it is on screen. */
export default function DemoVideo({ clip }: { clip: TClip }) {
  const { frameRef, playing, toggle } = useVideoLoop<HTMLDivElement>();
  const { width, height } = clip.video;
  return (
    <figure>
      <div
        ref={frameRef}
        style={{ aspectRatio: `${width} / ${height}` }}
        className="relative overflow-hidden rounded-lg bg-muted ring-1 ring-border"
      >
        <LoopVideo video={clip.video} />
        <VideoToggle playing={playing} onToggle={toggle} label={clip.label} />
      </div>
      <figcaption className="mt-2 text-sm text-muted-foreground">{clip.caption}</figcaption>
    </figure>
  );
}
