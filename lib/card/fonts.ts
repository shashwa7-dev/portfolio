import { Caveat, Alegreya_Sans_SC, IBM_Plex_Mono } from "next/font/google";

/**
 * The card is drawn on a canvas, and canvas cannot resolve CSS custom
 * properties: `ctx.font = "20px var(--font-hand)"` fails silently and leaves
 * the previous face in place. So the font objects live here and callers use
 * `.style.fontFamily`, which is a real resolved family name.
 *
 * The names next/font returns arrive already quoted. Pass them straight into
 * ctx.font and never strip or add quotes: mangling the quoting invalidates
 * the whole shorthand and silently keeps the previous font.
 *
 * cardMono is the card's own: the site's mono is DM Mono (app/layout.tsx),
 * and the card keeps IBM Plex Mono so an issued card never changes face.
 * Nothing in the page's DOM is set in it, so it is not preloaded, and the
 * browser would never fetch it for a canvas that draws once: wait for
 * `loadCardFonts` before drawing.
 */
export const cardHand = Caveat({
  subsets: ["latin"],
  weight: ["600"],
  variable: "--font-hand",
  display: "swap",
});

export const cardSticker = Alegreya_Sans_SC({
  subsets: ["latin"],
  weight: ["900"],
  style: ["italic"],
  variable: "--font-sticker",
  display: "swap",
});

export const cardMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-card-mono",
  preload: false,
  display: "swap",
});

export const CARD_FONTS = {
  hand: cardHand.style.fontFamily,
  sticker: cardSticker.style.fontFamily,
  mono: cardMono.style.fontFamily,
};

/** Fetches every face the card draws with. A face that fails still resolves: the card draws in its fallback. */
export async function loadCardFonts(): Promise<void> {
  if (!document.fonts) return;
  const faces = [`600 16px ${CARD_FONTS.hand}`, `italic 900 16px ${CARD_FONTS.sticker}`, `400 16px ${CARD_FONTS.mono}`, `500 16px ${CARD_FONTS.mono}`];
  await Promise.allSettled(faces.map((face) => document.fonts.load(face)));
}
