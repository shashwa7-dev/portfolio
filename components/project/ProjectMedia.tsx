"use client";

import { useState } from "react";
import Image from "next/image";
import { Play } from "@phosphor-icons/react/ssr";
import VideoModal from "@/components/common/VideoModal";

export default function ProjectMedia({
  thumbnail,
  preview,
  title,
}: {
  thumbnail: string;
  preview?: string;
  title: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <div className="group relative aspect-16/8 overflow-hidden rounded-2xl bg-elevated outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10">
        <Image
          src={thumbnail}
          alt={title}
          fill
          priority
          className="object-cover grayscale transition-[filter] duration-base ease-out group-hover:grayscale-0 group-has-[:focus-visible]:grayscale-0"
        />
        {preview && (
          <>
            {/* Decorative: the pill is the only control, so the dim is just a hover and focus state. */}
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 bg-black/40 opacity-0 transition-opacity duration-fast ease-out group-hover:opacity-100 group-has-[:focus-visible]:opacity-100"
            />
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-background/85 px-3 py-1.5 text-xs font-medium text-foreground backdrop-blur-sm transition-transform duration-fast ease-out active:scale-[0.97]"
            >
              <Play size={12} weight="fill" aria-hidden className="shrink-0 translate-x-px" />
              Watch demo
            </button>
          </>
        )}
      </div>
      {preview && (
        <VideoModal isOpen={open} onClose={() => setOpen(false)} videoUrl={preview} title={title} />
      )}
    </>
  );
}
