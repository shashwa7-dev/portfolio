export default function Loading() {
  return (
    <div
      data-page-loading
      role="status"
      className="flex min-h-svh flex-col items-center justify-center gap-3 overflow-hidden px-gutter pt-page pb-28 text-sm text-muted-foreground"
    >
      <div
        aria-hidden
        className="relative aspect-3/1 w-full max-w-80 bg-[url(/images/loading-f40.webp)] bg-contain bg-no-repeat"
      >
        <span className="absolute top-[58%] left-[48%] aspect-730/156 w-[38%] -translate-1/2 bg-linear-to-r from-[#acacac] from-95% to-[#59ab9f] to-95% mix-blend-color-dodge [mask:url(/images/intro-wordmark-mask.webp)_center/contain_no-repeat]" />
        <span className="absolute inset-y-0 left-0 hidden w-[150%] bg-[url(/images/loader-headlight.svg)] bg-contain bg-no-repeat dark:block" />
      </div>
      <span aria-hidden className="h-0.5 w-24 overflow-hidden rounded-full bg-border">
        <span className="mx-auto block h-full w-1/3 rounded-full bg-signal motion-safe:mx-0 motion-safe:animate-loading-bar" />
      </span>
      Loading…
    </div>
  );
}
