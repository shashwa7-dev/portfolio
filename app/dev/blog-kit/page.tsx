import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Container from "@/components/layout/Container";
import { CustomMDX } from "@/components/common/mdx";
import { SPECIMEN } from "@/lib/blog/specimen";
import { codeFont } from "@/lib/blog/codeFont";

// proxy.ts answers /dev/* with a real 404 outside `npm run dev`; the check
// below is a second guard (it alone would stream the 404 page with a 200).
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Blog kit specimen",
  robots: { index: false, follow: false },
};

/** Dev only: every figure and media kind of the blog kit, through the real post pipeline. */
export default function BlogKitSpecimen() {
  if (process.env.NODE_ENV !== "development") notFound();
  return (
    <main className="py-page">
      <Container width="reading">
        <h1 className="text-3xl font-semibold text-balance">Blog kit specimen</h1>
        <article className={`prose post-prose mt-8 ${codeFont.variable}`}>
          <CustomMDX source={SPECIMEN} />
        </article>
      </Container>
    </main>
  );
}
