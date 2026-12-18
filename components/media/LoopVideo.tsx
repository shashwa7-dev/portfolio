import Image from "next/image";
import type { TVideo } from "@/lib/caseStudies/types";

/**
 * A still with its video on top, filling a positioned parent. The video is
 * transparent until it has a frame, so the still is what shows under reduced
 * motion, without JavaScript and while the file loads. It is an image rather
 * than the `poster` attribute because a poster downloads at once and cannot
 * be lazy.
 */
export default function LoopVideo({ video }: { video: TVideo }) {
  return (
    <>
      <Image
        src={video.poster}
        alt=""
        fill
        sizes="(max-width: 704px) 100vw, 660px"
        className="object-cover"
      />
      <video
        src={video.src}
        aria-hidden
        preload="none"
        loop
        muted
        playsInline
        className="absolute inset-0 h-full w-full object-cover"
      />
    </>
  );
}
