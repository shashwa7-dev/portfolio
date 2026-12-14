"use client";

import { useSyncExternalStore } from "react";
import { formatClock } from "@/lib/clock";
import { location } from "@/lib/siteLinks";

const PLACEHOLDER = `00:00 ${location.tzLabel}`;

const now = () => formatClock(new Date(), location.timeZone, location.tzLabel);
const subscribe = (tick: () => void) => {
  const id = setInterval(tick, 15_000);
  return () => clearInterval(id);
};
const serverTime = () => null;

/**
 * Shashwat's local time, "10:42 IST". The homepage is static, so a time read
 * during render would be the build's forever: the server and the hydrating
 * render print an invisible placeholder of the same width (the face is mono)
 * and the real time follows straight after. Minutes are the precision, so it
 * ticks every 15 seconds rather than every second.
 */
export default function IstClock() {
  const time = useSyncExternalStore(subscribe, now, serverTime);
  return <span className={`tabular-nums ${time ? "" : "invisible"}`}>{time ?? PLACEHOLDER}</span>;
}
