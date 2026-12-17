import Image from "next/image";
import type { TStill, TStillCompare } from "@/lib/caseStudies/types";
import CompareFrame from "./CompareFrame";

/** Two screenshots under the same wipe handle as the recordings. */
export default function CompareStills({ compare }: { compare: TStillCompare }) {
  const { title, left, right, caption } = compare;
  return (
    <CompareFrame
      title={title}
      left={{ ...left, media: <Still still={left.still} /> }}
      right={{ ...right, media: <Still still={right.still} /> }}
      shape={right.still}
      caption={caption}
    />
  );
}

function Still({ still }: { still: TStill }) {
  return (
    <Image src={still.src} alt={still.alt} fill sizes="(max-width: 704px) 100vw, 660px" className="object-cover object-left-top" />
  );
}
