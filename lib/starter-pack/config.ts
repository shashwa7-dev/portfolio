/**
 * Everything on the starter pack badge, in one place.
 *
 * To add a shipped bubble, add a row to `bubbles` (and its logo under
 * `public/starter-pack/logos/`); the count on the badge follows. Nothing else
 * needs touching. Spec:
 * docs/superpowers/specs/2026-12-07-compact-badge-design.md
 */
export type BubbleDef = {
  id: string;
  name: string;
  src: string;
  /**
   * Radius in card units. Together the bubbles fill 15 to 25% of the
   * window and the biggest fits twice across it (tests hold both); Swoopy and
   * Sloosh are the biggest.
   */
  r: number;
  bg: string;
  fit: "cover" | "contain";
};

export type StarterPackConfig = {
  /** The name on the strip. */
  title: string;
  /**
   * `frost` is the strip's blurred copy; `blurLight`, `frost` and `blurHeavy`
   * make the progressive blur at the bottom. All made from `src` by
   * `npm run badge:frost`.
   */
  mascot: { src: string; frost: string; blurLight: string; blurHeavy: string; width: number; height: number; alt: string };
  bubbles: BubbleDef[];
};

const logo = (id: string, ext = "png") => `/starter-pack/logos/${id}.${ext}`;

export const starterPack: StarterPackConfig = {
  title: "offcod8",
  mascot: {
    src: "/starter-pack/mascot.webp",
    frost: "/starter-pack/mascot-frost.webp",
    blurLight: "/starter-pack/mascot-blur-light.webp",
    blurHeavy: "/starter-pack/mascot-blur-heavy.webp",
    width: 262,
    height: 829,
    alt: "Shashwat as a toy figure in an orange cap, round glasses, an offcod8 T-shirt and high-top sneakers",
  },
  bubbles: [
    { id: "swoopy", name: "Swoopy", src: logo("swoopy", "svg"), r: 36, bg: "#ffffff", fit: "contain" },
    { id: "sloosh", name: "Sloosh", src: logo("sloosh"), r: 30, bg: "#ffd84a", fit: "cover" },
    { id: "shopos", name: "ShopOS", src: logo("shopos"), r: 18, bg: "#ffffff", fit: "cover" },
    { id: "coinbase", name: "Coinbase", src: logo("coinbase"), r: 18, bg: "#0052ff", fit: "cover" },
    { id: "dehidden", name: "DeHidden", src: logo("dehidden"), r: 18, bg: "#b0224f", fit: "cover" },
    { id: "polygon", name: "Polygon", src: logo("polygon"), r: 18, bg: "#7b3fe4", fit: "cover" },
    { id: "santul", name: "Santul", src: logo("santul"), r: 18, bg: "#111410", fit: "cover" },
    { id: "playai", name: "Play AI", src: logo("playai"), r: 18, bg: "#000000", fit: "cover" },
  ],
};

/** The count on the strip: how many bubbles there are, in two digits. */
export function shippedCount(): string {
  return String(starterPack.bubbles.length).padStart(2, "0");
}
