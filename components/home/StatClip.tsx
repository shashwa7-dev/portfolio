import type { CSSProperties } from "react";
import { statArt } from "@/lib/homepage/clips";

export default function StatClip({ index }: { index: number }) {
  return (
    <span
      aria-hidden="true"
      className="symbol"
      style={{
        "--stat-art": `url(${statArt[index]})`,
        "--stat-still": `url(${statArt[index].replace(".svg", "-still.svg")})`,
      } as CSSProperties}
    />
  );
}
