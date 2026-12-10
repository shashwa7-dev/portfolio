import Image from "next/image";
import IstClock from "@/components/common/IstClock";
import { ROLE } from "@/lib/homepage/content";

/**
 * The first screen's top-left cell: who, what, and whether he is free. The
 * name is the page's only h1; the photo beside it is decoration (the name says
 * who it is), so its alt is empty.
 */
export default function Identity() {
  return (
    <div className="text-ui text-muted-foreground">
      <h1 className="text-body font-medium text-foreground">
        <Image
          src="/images/avatar.png"
          alt=""
          width={18}
          height={18}
          loading="eager"
          className="mr-2 inline-block size-4.5 rounded-full object-cover align-[-3px] ring-1 ring-line grayscale"
        />
        Shashwat Tripathi
      </h1>
      <p>{ROLE}</p>
      <p className="mt-1.5 font-mono text-meta">
        <IstClock /> <span aria-hidden>·</span> <span className="text-signal"><span aria-hidden>●</span> Open to work</span>
      </p>
    </div>
  );
}
