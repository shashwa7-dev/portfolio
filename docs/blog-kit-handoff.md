# Blog kit handoff

Updated 2026-12-18. Branch `feat/blog-kit` (from `master` at `578eec1`), not pushed.

## Where things stand

Part 1 (basics) is done: `docs/superpowers/plans/2026-12-18-blog-kit-part-1-basics.md`, all six tasks committed (`1cee816` to the review-fix commit on top).

- `lib/glyph.ts`: the section glyph hash, shared by `SectionGlyph` and the new `PostGlyph`; `glyphAccent` picks the accent dot (always a lit one).
- `PostGlyph` on the `/blogs` list (from `sm`) and at the top of each post (replaces the `image` banner; `image` feeds only the schema).
- The post `/og` card draws the glyph above the title (`ogUrl({ glyph })`, `OG_VERSION` map: only `post` bumped to 10).
- Code fences: `CodeBlock` head (file from `title="..." href="..."` meta, else the language) and `CopyButton`; site palette for highlighting under `.post-prose`; `output` fences unhighlighted.
- Post type (body `text-lg` / 1.7, title `text-3xl`, h2 `text-xl`, h3 `text-lg`), mono meta line, inline code, mono table heads, footnote markers.
- Footnotes in the right margin from 1280px (`Sidenotes`, `placeNotes`); endnotes below that. The TOC moved to the left (`left-6`), `/coffee` included.
- Docs: `docs/design-system.md` "Blog posts", a CLAUDE.md bullet.

## Verified

- `npm test`: 93 files before Task 5, 752 tests after it, all passing (glyph, seo, codeMeta, clipboard, placeNotes are the new suites).
- `npm run lint`: 0 errors, the same 16 pre-existing warnings as `master`.
- `bash scripts/verify-simplification.sh`: all checks pass. `npm run build`: success. Both bundle checks pass.
- `curl` on the dev server: `/og?...&glyph=building-a-nudge-service` returns a 200 PNG; the nudge post renders seven code heads (SQL, Text, TypeScript); `/coffee` returns 200.
- Not looked at in a browser (Shashwat checks visually). **No post has footnotes yet**, so the margin notes have only the unit-tested placement behind them: add a `[^1]` to a post to see them.

## Review

One whole-branch review (fresh agent) after Task 6. Fixed:
- GFM's "Footnotes" heading lost its `sr-only` class and `id` through the custom `h2` (`createHeading` now keeps a given id and class).
- From 1280px a click on a footnote marker scrolled to the hidden endnotes; a pointer click now stays put (keyboard still follows the link).
- Code blocks took the image gap (32px) once wrapped in a `figure`; they keep the code gap.
- Notes no longer flash at the top for a frame (`useLayoutEffect`), copied notes drop repeated ids, note links are underlined, Copy is not shown for a block with no text source, the hash comment is corrected.

Left open: every Copy button is named just "Copy" (consider "Copy code" or the file name); the `/coffee` TOC on the left and the contrast of `--subtle` comments on the code card need a visual check.

## Calls made in Part 1 (overrule any)

- The og glyph sits above the title, not between title and meta (a two-line title has no meta line under it).
- `post-prose` went on the article in Task 4, not Task 5, so the code styles applied from their own commit.
- From 1280px the endnotes are visually hidden, not removed, so screen readers keep them; the margin copies are `aria-hidden` and their links leave the tab order.
- h2 keeps the prose's ruled `article-heading`; only its size changed.

## Next step

Write the Part 2 (figures) plan from spec sections 3 and 6 (`docs/superpowers/specs/2026-12-18-blog-kit-design.md`), then build it. Read first: this file, the spec, CLAUDE.md's "blog kit" bullet, `docs/design-system.md` "Blog posts". Work lean: build the tasks back to back, run the checks once, one review at the end.

## Gotchas

- `tsc --noEmit` reports two errors in stale `.next/` types for a deleted `app/dev/intro` route; ignore anything under `.next/`.
- `.post-prose` rules are unlayered and sit after the `.prose` block in `app/globals.css`; rhythm overrides need the doubled `.post-prose.prose` to outrank the shared `:is()` selectors.
- The stash `wip on fix/homepage-og-cache-bust ...` is still there; ask Shashwat whether to drop it.
