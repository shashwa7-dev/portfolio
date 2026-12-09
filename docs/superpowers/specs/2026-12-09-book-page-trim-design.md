# Book page, trimmed

Date: 2026-12-09. Branch: `home-cleanup`. A small change.

## Why

Shashwat wants the book routes more minimal without much change. Review of `/books/[slug]`: the Buy CTA plus two more pills, a divider line, a tiny uppercase "Chapters" label, every chapter a bordered box (17 on Advanced React), read chapters both struck through and checked, and chapter titles truncated with no way to the full text.

## Approaches

Shown in the visual companion on 2026-12-09 (today vs trimmed, for the book page and the `/books` grid). **Picked by Shashwat: the trimmed book page, with Buy as a link rather than a CTA; `/books` stays exactly as it is.** `/shelf` is untouched.

## Design (`app/books/[slug]/page.tsx` only)

1. Header row as today (cover left, text right from `md`), cover 112px wide (`w-28`), in colour (no grayscale, no hover group).
2. `h1` `text-3xl font-medium tracking-tight`, then the description (`text-base leading-relaxed text-muted-foreground`), then one `MetaLine`: the author, "N of M chapters" (`tabular-nums`), "Reading" or "Completed", and `MetaLink` "Buy" to `book.link`.
3. No pills, no divider.
4. Chapters: `h2` "Chapters" (`text-xl font-medium tracking-tight`), then an `ol` of plain rows: the number (`font-label text-2xs tabular-nums text-subtle`, two digits), the title (wraps, never truncated), and a Phosphor `Check` (`aria-label="Read"`) on read chapters, whose title is `text-muted-foreground`. No borders, fills, hover or strike-through.
5. `components/common/Link.tsx` is deleted if nothing else uses it.

## Calls made by Claude

Status words stay "Reading" / "Completed"; the cover size; no unit test (UI only; the vitest suite covers `lib/` alone), verified by the build and the rendered HTML.
