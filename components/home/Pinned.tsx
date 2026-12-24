"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Play, PushPin } from "@phosphor-icons/react/ssr";
import type { TPin } from "@/lib/pins";
import styles from "./Pinned.module.css";

/**
 * What is pinned, on one slim line under the intro (Shashwat, 2026-12-24):
 * seen first, and it takes no room from Work. No labels: the pin icon says it.
 * Each pin is an avatar; with more than one, pressing an avatar picks which
 * one the line shows. Hover or keyboard focus shows it as a print, pinned over
 * the page; touch screens get the line alone.
 */
export default function Pinned({ pins }: { pins: TPin[] }) {
  const [at, setAt] = useState(0);
  const pin = pins[at];
  if (!pin) return null;
  const many = pins.length > 1;
  return (
    <div data-cell="pin" className={styles.cell}>
      <div className={styles.line}>
        <PushPin size={15} weight="fill" aria-hidden className={styles.icon} />
        {many && (
          <span role="group" aria-label="Pinned items" className={styles.avatars}>
            {pins.map(({ href, title, avatar }, i) => (
              <button key={href} type="button" aria-label={title} aria-pressed={i === at} onClick={() => setAt(i)}>
                <Avatar src={avatar} />
              </button>
            ))}
          </span>
        )}
        <Link href={pin.href} className={`home-link ${styles.link}`}>
          <span className="sr-only">Pinned: </span>
          {!many && <Avatar src={pin.avatar} />}
          <span className="home-link-label type-item min-w-0 truncate text-foreground">{pin.title}</span>
        </Link>
        <div className={styles.print} aria-hidden>
          <Tack />
          <Image src={pin.picture.src} alt="" width={pin.picture.width} height={pin.picture.height} sizes="320px" className={styles.photo} />
          <span className={`type-small ${styles.kind}`}>{pin.kind}</span>
          <div className={styles.caption}>
            <span className="type-small text-pretty">{pin.line}</span>
            {pin.fact && (
              <span className="type-meta flex shrink-0 items-center gap-1">
                <Play size={11} weight="fill" />
                {pin.fact}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function Avatar({ src }: { src: string }) {
  return <Image src={src} alt="" width={28} height={28} className={styles.avatar} />;
}

/** A push pin in the site's accent, seen a little from the side. */
function Tack() {
  return (
    <svg viewBox="0 0 28 34" className={styles.tack}>
      <path d="m13 20-3 12" stroke="#0d0c0b" strokeWidth={2} strokeLinecap="round" />
      <g fill="var(--signal)" stroke="#0d0c0b" strokeWidth={1.8} strokeLinejoin="round">
        <path d="M9 10 6.5 17c3 4 10 5.5 14.5 3.5L20.5 12z" />
        <ellipse cx={15.5} cy={8} rx={8.5} ry={5.5} transform="rotate(14 15.5 8)" />
      </g>
      <path d="M11 6.5c1.5-1.5 4-1.8 6-1.2" fill="none" stroke="#fff" strokeWidth={1.6} strokeLinecap="round" opacity={0.7} />
    </svg>
  );
}
