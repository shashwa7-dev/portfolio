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
      <div className="rounded-2xl border border-border-strong bg-elevated p-0.75">
        <div className="group relative aspect-16/8 overflow-hidden rounded-lg">
          <Image
            src={thumbnail}
            alt={title}
            fill
            priority
            className="object-cover"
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
      </div>
      {preview && (
        <VideoModal isOpen={open} onClose={() => setOpen(false)} videoUrl={preview} title={title} />
      )}
    </>
  );
}
