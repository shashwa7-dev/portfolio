/**
 * Draws the homepage timeline's cursor, a sketched paper boat, to
 * public/home/boat.png and boat@2x.png. PNG because Safari does not take an
 * SVG cursor. Ink with a paper edge, so it reads on both themes. The
 * hotspot is the keel, at 14,23 (app/globals.css, `.pulse`), so the boat
 * floats on the dots.
 *
 *   node scripts/timeline-cursor.mjs
 */
import sharp from "sharp";

/** The cursor in CSS px; the drawing itself is on a 40-unit square. */
const SIZE = 28;
const SAIL = "M20.2 4 C23.6 9.6 27 15 30.2 21.2 L20 26 L10 21.4 C13.2 15.4 16.8 9.8 20.2 4Z";
const HULL = "M3 17.6 C8.6 20.4 14.4 22.8 20 25.6 C25.8 22.8 31.4 20.2 37 17.4 C34.6 23.2 31.8 28.4 28.6 33.6 C22.8 34 17.2 34 11.4 33.6 C8.2 28.4 5.4 23.2 3 17.6Z";

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" stroke-linecap="round" stroke-linejoin="round">
  <g fill="#fffdf8" stroke="#fffdf8" stroke-width="4"><path d="${SAIL}"/><path d="${HULL}"/></g>
  <path d="${SAIL}" fill="#ffd166" stroke="#1f1c18" stroke-width="1.8"/>
  <path d="M20.2 4 C23.6 9.6 27 15 30.2 21.2 L20 26Z" fill="#e6a02a" stroke="#1f1c18" stroke-width="1.4"/>
  <path d="${HULL}" fill="#ef6a45" stroke="#1f1c18" stroke-width="1.8"/>
  <g fill="none" stroke="#1f1c18" stroke-width="1.1">
    <path d="M20 25.8 C17.4 28.6 14.6 31 11.8 33.2"/>
    <path d="M20 25.8 C22.6 28.6 25.4 31 28.2 33.2"/>
  </g>
</svg>`;

for (const scale of [1, 2]) {
  await sharp(Buffer.from(svg), { density: 72 * scale * 4 })
    .resize(SIZE * scale, SIZE * scale)
    .png()
    .toFile(`public/home/boat${scale === 1 ? "" : "@2x"}.png`);
}
