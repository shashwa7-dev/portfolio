"use client";

import type { TCompare } from "@/lib/caseStudies/types";
import CompareFrame from "./CompareFrame";
import LoopVideo from "./LoopVideo";
import VideoToggle from "./VideoToggle";
import { useVideoLoop } from "./useVideoLoop";

/**
 * Two recordings under one wipe handle. Both loop at their full length and
 * are not kept in step: readers flip back and forth, they do not compare
 * frames.
 */
export default function CompareSlider({ compare }: { compare: TCompare }) {
  const { title, left, right, caption } = compare;
  const { frameRef, playing, toggle } = useVideoLoop<HTMLDivElement>();
  return (
    <CompareFrame
      ref={frameRef}
      title={title}
      left={{ ...left, media: <LoopVideo video={left.video} /> }}
      right={{ ...right, media: <LoopVideo video={right.video} /> }}
      shape={right.video}
      caption={caption}
    >
      <VideoToggle playing={playing} onToggle={toggle} label={title} />
    </CompareFrame>
  );
}
