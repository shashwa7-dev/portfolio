import Image from "next/image";
import { cn } from "@/lib/utils";
import type { TShot } from "@/lib/creative/types";
import styles from "./Creative.module.css";

/** A still from a film in the pages' one picture frame. */
export default function Shot({ shot, sizes, whole, className }: { shot: TShot; sizes: string; whole?: boolean; className?: string }) {
  return (
    <Image
      src={shot.src}
      alt={shot.alt}
      width={shot.width}
      height={shot.height}
      sizes={sizes}
      data-whole={whole || undefined}
      style={shot.focus ? { objectPosition: shot.focus } : undefined}
      className={cn(styles.shot, className)}
    />
  );
}
