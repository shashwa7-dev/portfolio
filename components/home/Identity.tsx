import Image from "next/image";
import IstClock from "@/components/common/IstClock";
import GetInTouch from "@/components/home/GetInTouch";
import { ROLE } from "@/lib/homepage/content";

/**
 * The first screen's identity cell, left of the spine: who, what, and
 * whether he is free at its top, the two ways to reach him (GetInTouch) at
 * its foot (the cell is a flex column, spaced between). The name is the
 * page's only h1; the photo beside it is decoration (the name says who it
 * is), so its alt is empty. The name block is `w-fit` and marked
 * `data-badge-clear`, so the badge hanging in this cell keeps clear of its
 * right edge. Below 1024px the clock and "Open to work" take a line each.
 */
export default function Identity() {
  return (
    <>
      <div data-badge-clear className="w-fit text-ui text-muted-foreground">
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
          <IstClock /> <span aria-hidden className="max-lg:hidden">·</span>{" "}
          <span className="text-signal max-lg:block">
            <span aria-hidden>●</span> Open to work
          </span>
        </p>
      </div>
      <GetInTouch />
    </>
  );
}
