/**
 * Writes the homepage hologram's baked soft foil (lib/holoSoft.ts).
 * Re-run with `npm run holo:soft` whenever HOLO_FOIL in lib/holo.ts changes;
 * lib/holoSoft.test.ts fails until you do.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { renderHoloSoft } from "../lib/holoSoft";

const OUT = "public/home/holo-soft.webp";

mkdirSync("public/home", { recursive: true });
renderHoloSoft().then((buf) => {
  writeFileSync(OUT, buf);
  console.log(`${OUT}: ${buf.length} bytes`);
});
