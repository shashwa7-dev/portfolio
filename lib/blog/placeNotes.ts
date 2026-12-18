/**
 * Where each margin note goes. In document order, each note sits level with
 * its marker (`anchor`, px from the article's top) unless that would overlap
 * the note above it, in which case it starts `gap` px below that one.
 */
export function placeNotes(items: { anchor: number; height: number }[], gap: number): number[] {
  const tops: number[] = [];
  let floor = -Infinity;
  for (const { anchor, height } of items) {
    const top = Math.max(anchor, floor);
    tops.push(top);
    floor = top + height + gap;
  }
  return tops;
}
