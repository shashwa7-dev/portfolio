"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Play } from "@phosphor-icons/react/ssr";
import MediaFrame, { dimension } from "./MediaFrame";
import { POST_IMAGE_SIZES } from "./Still";

/**
 * A longer demo with sound and controls: a lazy poster and a play button,
 * and nothing downloads until the reader asks for it:
 * `<Demo src="..." poster="..." width="1280" height="720" caption="..." />`.
 */
export default function Demo({
  src,
  poster,
  width,
  height,
  caption,
  chip = "video",
}: {
  src: string;
  poster: string;
  width: string | number;
  height: string | number;
  caption: string;
  chip?: string;
}) {
  const where = `<Demo src="${src}">`;
  const aspect = { width: dimension(width, "width", where), height: dimension(height, "height", where) };
  const [started, setStarted] = useState(false);
  const video = useRef<HTMLVideoElement>(null);

  // The button goes away on press, so focus moves to the player it became.
  useEffect(() => {
    if (started) video.current?.focus();
  }, [started]);

  return (
    <MediaFrame where={where} count="video" caption={caption} chip={started ? undefined : chip} aspect={aspect}>
      {started ? (
        <video ref={video} src={src} controls autoPlay playsInline tabIndex={-1} aria-label={caption} className="absolute inset-0 h-full w-full" />
      ) : (
        <>
          <Image src={poster} alt="" fill sizes={POST_IMAGE_SIZES} className="object-cover" />
          <button
            type="button"
            onClick={() => setStarted(true)}
            aria-label={`Play video: ${caption}`}
            className="absolute inset-0 m-auto grid size-12 place-items-center rounded-full bg-black/60 text-white hover:bg-black/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal"
          >
            <Play aria-hidden weight="fill" className="size-5" />
          </button>
        </>
      )}
    </MediaFrame>
  );
}
