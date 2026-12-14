"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowUpRight, House } from "@phosphor-icons/react/ssr";
import { Button } from "@/components/ui/button";

const destinations = [
  ["Work", "/#experience"],
  ["Projects", "/#projects"],
  ["Writing", "/blogs"],
  ["Books", "/books"],
] as const;

export default function NotFound() {
  const router = useRouter();

  return (
    <main data-not-found className="relative isolate flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-[#181c1c] px-4 pt-16 pb-24 md:items-end md:justify-start md:pt-10 md:pr-10">
      <div
        aria-hidden
        className="absolute -inset-3 -z-10 bg-[url(/images/404-fuji.webp)] bg-cover bg-[position:13%_center] opacity-45 blur-[2px] md:bg-[position:20%_center] md:blur-[4px]"
      />
      <div aria-hidden className="absolute inset-0 -z-10 bg-linear-to-b from-black/15 via-transparent to-black/35" />
      <div className="w-full max-w-[368px] text-center overflow-hidden rounded-2xl border border-white/50 bg-background/65 shadow-xl backdrop-blur-2xl backdrop-saturate-150 dark:border-white/25 dark:bg-background/60 [@media(prefers-reduced-transparency:reduce)]:bg-background!">
        <div aria-hidden className="pt-4 pr-5 text-right font-dot text-5xl leading-none tracking-[-0.07em]">
          404<span className="ml-[0.08em] inline-block size-[0.14em] rounded-full bg-signal" />
        </div>
        <div
          aria-hidden
          className="mx-auto h-20 w-56 bg-[url(/images/disconnected.svg)] bg-contain bg-center bg-no-repeat [mask-image:linear-gradient(to_right,transparent,black_16%,black_84%,transparent)]"
        />
        <div className="px-4 pt-1 pb-5">
          <h1 className="text-3xl font-semibold tracking-tight">
            <span className="sr-only">404 — </span>Page not found
          </h1>
          <p className="mx-auto mt-2 max-w-64 text-sm text-foreground/85">
            The link may be broken or the page may have moved.
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <Button asChild>
              <Link href="/"><House />Go home</Link>
            </Button>
            <Button variant="outline" onClick={() => router.back()}>
              <ArrowLeft />Go back
            </Button>
          </div>
        </div>
        <nav aria-label="Other pages" className="grid grid-cols-2 border-t border-foreground/15">
          {destinations.map(([label, href]) => (
            <Link
              key={href}
              href={href}
              className="flex min-h-11 items-center justify-between border-foreground/15 px-5 text-sm hover:bg-background/40 even:border-l nth-[n+3]:border-t"
            >
              {label}
              <ArrowUpRight aria-hidden className="text-signal" />
            </Link>
          ))}
        </nav>
      </div>
    </main>
  );
}
