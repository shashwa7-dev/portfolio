"use client";

import dynamic from "next/dynamic";

/**
 * The playground in a chunk of its own. Every post shares one client bundle,
 * so a plain import put it in front of readers of every post; through
 * `next/dynamic` (still server-rendered) only the nudge post loads it.
 */
const LazyPlayground = dynamic(() => import("./Playground"));
export default LazyPlayground;
