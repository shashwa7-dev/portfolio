/**
 * Everything on the starter pack badge, in one place. Spec:
 * docs/superpowers/specs/2026-12-07-compact-badge-design.md
 */
export type StarterPackConfig = {
  /** The name on the strip. */
  title: string;
  /**
   * `frost` is the strip's blurred copy, made from `src` by `npm run
   * badge:frost`.
   */
  mascot: { src: string; frost: string; width: number; height: number; alt: string };
};

export const starterPack: StarterPackConfig = {
  title: "offcod8",
  mascot: {
    src: "/starter-pack/mascot.webp",
    frost: "/starter-pack/mascot-frost.webp",
    width: 835,
    height: 1029,
    alt: "A man holding a hand-written sign that reads: No plan B, I'll make this sh*t happen",
  },
};
