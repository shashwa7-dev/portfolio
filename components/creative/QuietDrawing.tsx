import type { TQuiet } from "@/lib/creative/types";
import styles from "./Creative.module.css";

const HEIGHTS = [14, 28, 14, 28, 26, 34, 26, 16, 24, 23, 39, 17, 20, 15, 34, 23, 33, 20, 18, 28, 28, 36, 18, 16, 15, 39, 19, 29, 15, 25, 30, 31];

const SIZE: Record<TQuiet, (h: number) => number> = {
  muffled: (h) => h,
  wordless: (h) => h,
  low: (h) => h * 0.32,
  none: () => 2,
};

/** A small picture of the sound: pale when muffled, tiny when low, hollow without words, flat without music. */
export default function QuietDrawing({ how }: { how: TQuiet }) {
  return (
    <svg viewBox="0 0 320 48" className={styles.quiet} data-how={how} aria-hidden>
      {HEIGHTS.map((h, i) => {
        const height = SIZE[how](h);
        return <rect key={i} x={i * 10 + 0.75} y={24 - height / 2} width={4.5} height={height} rx={2} />;
      })}
    </svg>
  );
}
