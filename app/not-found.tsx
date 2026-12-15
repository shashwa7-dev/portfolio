"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "@phosphor-icons/react/ssr";
import Container from "@/components/layout/Container";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  const router = useRouter();

  return (
    <Container as="main" className="py-page">
      <div className="flex min-h-96 items-end justify-center rounded-xl bg-[url(/images/404-fuji.webp)] bg-cover bg-[position:14%_center] p-3 sm:items-start sm:justify-end sm:bg-center sm:p-5">
        <div className="w-full max-w-64 rounded-xl border border-white/25 bg-background/90 p-4 text-center shadow-sm backdrop-blur-md">
          <div
            aria-hidden
            className="mx-auto h-14 w-40 bg-[url(/images/disconnected.svg)] bg-contain bg-center bg-no-repeat [mask-image:linear-gradient(to_right,transparent,black_16%,black_84%,transparent)]"
          />
          <h1 className="mt-1 text-base font-semibold">
            <span className="mr-2 font-normal text-muted-foreground">404</span>{" "}
            Page not found
          </h1>
          <div className="mt-3 flex flex-wrap items-center justify-center gap-1">
            <Button asChild>
              <Link href="/">Go home</Link>
            </Button>
            <Button variant="ghost" onClick={() => router.back()}>
              <ArrowLeft aria-hidden /> Go back
            </Button>
          </div>
        </div>
      </div>
    </Container>
  );
}
