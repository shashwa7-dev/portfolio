/** Small colour and chance helpers for the painting. Pure. */
type RGB = [number, number, number];

function rgb(hex: string): RGB {
  const n = parseInt(hex.slice(1), 16);
  return [n >> 16, (n >> 8) & 255, n & 255];
}

/** `amount` above 0 goes towards white, below 0 towards black (-1 to 1). */
export function mix(hex: string, amount: number): string {
  const parts = rgb(hex).map((v) => Math.round(amount < 0 ? v * (1 + amount) : v + (255 - v) * amount));
  return `rgb(${parts.join(" ")})`;
}

function luminance(hex: string): number {
  const [r, g, b] = rgb(hex).map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Too dark to read the film's ink on: under the 4.5:1 that small text needs. */
export function isDark(hex: string): boolean {
  return (luminance(hex) + 0.05) / (luminance("#0d0c0b") + 0.05) < 4.5;
}

/** The same numbers for the same seed, so a redrawn stroke keeps its hairs. */
export function seeded(seed: number): () => number {
  let n = seed;
  return () => (n = (n * 16807) % 2147483647) / 2147483647;
}

export const newSeed = () => 1 + Math.floor(Math.random() * 1e6);
