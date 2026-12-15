import Breadcrumbs from "@/components/layout/Breadcrumbs";
import type { Metadata } from "next";
import { baseUrl } from "@/app/sitemap";
import Container from "@/components/layout/Container";
import Label from "@/components/layout/Label";
import { ogUrl } from "@/lib/seo";
import { releases } from "../releases";

const DESCRIPTION = "Every Swoopy release: what's new and what got better.";

export const metadata: Metadata = {
  title: "Swoopy: version history",
  description: DESCRIPTION,
  alternates: { canonical: `${baseUrl}swoopy/changelog` },
  openGraph: {
    title: "Swoopy: version history",
    description: DESCRIPTION,
    url: `${baseUrl}swoopy/changelog`,
    images: [{ url: ogUrl({ title: "Swoopy", subtitle: "Version history", type: "generic", label: "Chrome extension", meta: `v${releases[0].version}` }) }],
  },
};

export default function SwoopyChangelog() {
  return (
    <main className="py-page">
      <Breadcrumbs
        trail={[
          { name: "Projects", path: "projects" },
          { name: "Swoopy", path: "swoopy" },
          { name: "Version history", path: "swoopy/changelog" },
        ]}
      />
      <Container width="reading">
        <h1 className="text-foreground text-lg font-semibold">Version history</h1>
        <p className="mt-3 text-muted-foreground">{DESCRIPTION}</p>

        <ol className="mt-article space-y-article">
          {releases.map((r) => (
            <li key={r.version} id={`v${r.version}`} className="scroll-mt-16 md:grid md:grid-cols-[9rem_1fr] md:gap-8">
              <div className="mb-3 md:mb-0">
                <p className="font-mono text-lg font-medium text-foreground">v{r.version}</p>
                <p className="font-mono text-xs text-muted-foreground">{r.date}</p>
                {r.status === "In review" && (
                  <span className="mt-2 inline-block rounded-sm border border-border px-2 py-0.5 font-mono text-2xs uppercase tracking-label text-subtle">
                    In review
                  </span>
                )}
              </div>
              <div>
                <p className="text-reading text-foreground">{r.summary}</p>
                {r.groups.map((g) => (
                  <div key={g.title} className="mt-5">
                    <Label>{g.title}</Label>
                    <ul className="mt-2 list-disc space-y-1.5 pl-5 text-reading text-muted-foreground marker:text-subtle">
                      {g.items.map((it) => (
                        <li key={it}>{it}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </li>
          ))}
        </ol>
      </Container>
    </main>
  );
}
