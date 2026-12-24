/**
 * Renders each film's link-preview image into `public/og/film-<slug>.jpg`: the
 * film's own thumbnail, with its running time and the wordmark on top.
 *
 * Run it with `npm run og:films` when a film is added or its poster changes.
 * The output is committed, like the souvenir card's. It is a JPEG because some
 * apps do not show a WebP preview.
 */
import { createCanvas, GlobalFonts, loadImage } from "@napi-rs/canvas";
import { writeFile } from "node:fs/promises";
import { join } from "node:path";
import { films, runtime } from "@/lib/creative";

const W = 1200;
const H = 630;
const PUBLIC = join(process.cwd(), "public");

async function main() {
  GlobalFonts.registerFromPath(join(PUBLIC, "fonts/DMSans-SemiBold.woff"), "Film");
  const wordmark = await loadImage(join(PUBLIC, "og/wordmark-ink.png"));
  for (const film of films) {
    const canvas = createCanvas(W, H);
    const ctx = canvas.getContext("2d");
    const poster = await loadImage(join(PUBLIC, film.poster.src));
    const height = (W * poster.height) / poster.width;
    // 16:9 is a little taller than the card: trim both ends, keeping the hair and the title.
    ctx.drawImage(poster, 0, (H - height) * 0.4, W, height);

    const label = `Film · ${runtime(film)}`;
    ctx.font = "26px Film";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#0d0c0b";
    ctx.beginPath();
    ctx.roundRect(40, 36, ctx.measureText(label).width + 44, 52, 26);
    ctx.fill();
    ctx.fillStyle = "#fdfcf9";
    ctx.fillText(label, 62, 63);

    ctx.drawImage(wordmark, W - 40 - 154, 44, 154, 33);
    const file = join(PUBLIC, `og/film-${film.slug}.jpg`);
    await writeFile(file, await canvas.encode("jpeg", 88));
    console.log(file);
  }
}

void main();
