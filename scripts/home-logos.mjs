import { mkdir } from "node:fs/promises";
import sharp from "sharp";

await mkdir("public/home/logos", { recursive: true });
for (const [name, path] of Object.entries({
  coinbase: "clients/client_coinbase.png",
  polygon: "clients/client_polygon.jpg",
  shopos: "images/shopos.jpeg",
  sloosh: "images/sloosh.png",
  swoopy: "swoopy/icons/swoopy.svg",
  santul: "projects/santul-icon.webp",
})) {
  await sharp("public/" + path).resize(96, 96).webp().toFile("public/home/logos/" + name + ".webp");
}
