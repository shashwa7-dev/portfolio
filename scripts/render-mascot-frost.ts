/**
 * Writes the badge strip's frosted figure (lib/starter-pack/frost.ts).
 * Re-run with `npm run badge:frost` whenever public/starter-pack/mascot.webp
 * changes; lib/starter-pack/frost.test.ts fails until you do.
 */
import { renderFrost } from "../lib/starter-pack/frost";

const SRC = "public/starter-pack/mascot.webp";
const OUT = "public/starter-pack/mascot-frost.webp";

renderFrost(SRC)
  .webp({ quality: 70 })
  .toFile(OUT)
  .then((info) => console.log(`${OUT}: ${info.width} x ${info.height}, ${info.size} bytes`));
