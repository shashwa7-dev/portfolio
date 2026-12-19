"use client";

import LoopVideo from "@/components/media/LoopVideo";
import VideoToggle from "@/components/media/VideoToggle";
import { useVideoLoop } from "@/components/media/useVideoLoop";
import MediaFrame, { dimension } from "./MediaFrame";

/**
 * A short, silent loop in a post, playing while it is on screen and still
 * under reduced motion (the case studies' loop, shared):
 * `<Loop src="..." poster="..." width="1280" height="720" caption="..." />`.
 */
export default function Loop({
  src,
  poster,
  width,
  height,
  caption,
  chip = "loop",
}: {
  src: string;
  poster: string;
  width: string | number;
  height: string | number;
  caption: string;
  chip?: string;
}) {
  const where = `<Loop src="${src}">`;
  const video = { src, poster, width: dimension(width, "width", where), height: dimension(height, "height", where) };
  const { frameRef, playing, toggle } = useVideoLoop<HTMLDivElement>();
  return (
    <MediaFrame where={where} count="video" caption={caption} chip={chip} aspect={video} frameRef={frameRef}>
      <LoopVideo video={video} />
      <VideoToggle playing={playing} onToggle={toggle} label={caption} />
    </MediaFrame>
  );
}
