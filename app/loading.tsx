export default function Loading() {
  return (
    <div
      role="status"
      aria-label="Loading"
      className="loader-scene fixed inset-0 z-50 grid place-items-center overflow-hidden"
    >
      <div
        aria-hidden
        className="relative isolate aspect-[3/1] w-[min(88vw,68svh,32rem)] bg-[url(/images/loading-f40.webp)] bg-contain bg-no-repeat"
      >
        <span className="car-wordmark" />
        <span className="absolute inset-y-0 left-0 hidden w-[150%] bg-[url(/images/loader-headlight.svg)] bg-contain bg-no-repeat dark:block" />
        <div className="absolute top-[79.4%] left-[31%] h-[3.2%] w-[34%] -translate-y-1/2 rounded-full bg-black/60">
          <div className="h-full overflow-hidden rounded-full [filter:drop-shadow(0_0_2px_#27eab9)_drop-shadow(0_0_5px_#27eab9)]">
            <div className="h-full w-1/3 animate-loading-bar rounded-full bg-[radial-gradient(ellipse_at_center,#fff_8%,#83ffe0_32%,#15c59e_55%,transparent_75%)] [animation-timing-function:linear] motion-reduce:mx-auto motion-reduce:animate-none" />
          </div>
        </div>
      </div>
    </div>
  );
}
