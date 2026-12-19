import Image from "next/image";
import MediaFrame, { dimension } from "./MediaFrame";

/** The width a post image is drawn at, at most: the measure less its gutter. */
export const POST_IMAGE_SIZES = "(max-width: 704px) 100vw, 640px";

/**
 * A still or a GIF in a post: `<Still src="..." alt="..." width="1200" height="800" caption="..." />`.
 * A GIF is served as itself (`unoptimized`), or it would stop moving, and gets a "gif" chip.
 */
export default function Still({
  src,
  alt,
  width,
  height,
  caption,
  chip,
}: {
  src: string;
  alt: string;
  width: string | number;
  height: string | number;
  caption: string;
  chip?: string;
}) {
  const where = `<Still src="${src}">`;
  if (typeof alt !== "string" || !alt.trim()) throw new Error(`${where}: alt="..." is required`);
  const w = dimension(width, "width", where);
  const h = dimension(height, "height", where);
  // A query string (`a.gif?v=2`) still names a GIF.
  const gif = /\.gif(?:[?#]|$)/i.test(src);
  return (
    <MediaFrame where={where} count="image" caption={caption} chip={chip ?? (gif ? "gif" : undefined)}>
      <Image src={src} alt={alt} width={w} height={h} sizes={POST_IMAGE_SIZES} unoptimized={gif} className="block h-auto w-full" />
    </MediaFrame>
  );
}
