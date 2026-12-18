/** FNV-1a over the first UTF-16 unit of each code point (`for...of` walks code points). */
function fnv1a(text: string): number {
  let h = 2166136261;
  for (const ch of text) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return h;
}

/**
 * The glyph's pattern: an FNV-1a hash of the label, so a label always gets
 * the same mark and new sections need no hand-kept table. Four to seven dots
 * are lit, so none reads as empty or as a solid block.
 */
export function glyph(label: string): boolean[] {
  const h = fnv1a(label);
  const dots = Array.from({ length: 9 }, (_, i) => ((h >>> i) & 1) === 1);
  for (let i = 0; dots.filter(Boolean).length < 4; i += 2) dots[i % 9] = true;
  for (let i = 1; dots.filter(Boolean).length > 7; i += 2) dots[i % 9] = false;
  return dots;
}

/**
 * The one dot a post's glyph draws in the accent: the index (0 to 8) of one
 * of its lit cells, picked by a second hash of `slug + "!"`, so it never
 * lands on an unlit cell and stays put for a given slug.
 */
export function glyphAccent(slug: string): number {
  const lit = glyph(slug).flatMap((on, i) => (on ? [i] : []));
  return lit[(fnv1a(`${slug}!`) >>> 0) % lit.length];
}
