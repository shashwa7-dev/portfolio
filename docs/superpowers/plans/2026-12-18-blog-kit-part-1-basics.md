# Blog Kit, Part 1 (Basics) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Every blog post gets the kit's type, code blocks with a head and Copy, margin notes, the two table patterns, and the big-glyph thumbnail on the `/blogs` list, the post top and the post's `/og` card.

**Architecture:** Pure logic (glyph hash, code-fence meta, note placement, OG URL) lives in tested `lib/` modules; thin components in `components/blog/` render it; all new CSS is scoped under a `post-prose` class on the post's `<article>` so case studies keep their look. Figures (Part 2), moving the posts (Part 3) and the `blog-kit` skill (Part 4) get their own plans.

**Tech Stack:** Next.js 16 App Router, React 19, `next-mdx-remote` v6 with `remark-gfm`, `sugar-high`, Tailwind 4 (configured from `tailwind.config.ts`), `next/og` (Satori), vitest (node env, `lib/**/*.test.ts`).

**Spec:** `docs/superpowers/specs/2026-12-18-blog-kit-design.md` (sections 1, 2, 4, 5, 8 and "Calls made after the builder check").

## Global Constraints

- Colours from site tokens only (`--foreground`, `--elevated`, `--border`, `--line`, `--subtle`, `--muted-foreground`, `--signal`); spearmint `--signal` is the one accent. The `/og` route is the one exception (Satori has no CSS variables): it uses literals, and the accent there is `#22c7ad`.
- Type: DM Sans prose, IBM Plex Mono for metadata, labels and code, Doto never inside a post. Sizes from the Tailwind scale; no `text-[Npx]`; no new scale keys. Body `text-lg`, title `text-3xl`, h2 `text-xl`, h3 `text-lg` semibold.
- Motion values only from `lib/motionVariants.ts` / their CSS mirrors. (Part 1 adds no motion.)
- Icons from `@phosphor-icons/react/ssr` only.
- No em-dashes in any copy, comment-free UI strings included.
- Nothing outside `components/home/` imports from `components/home/` (verify C35).
- Case studies (`StudyBody`, `prose work-story`) must look exactly as before: every new rule sits under `.post-prose`.
- Done means: `npm test`, `npm run lint`, `bash scripts/verify-simplification.sh` and `npm run build` all pass. No browser checks (Shashwat verifies visually).
- Commits carry no Claude attribution. Ask Shashwat before the first commit on `feat/blog-kit`.

## Review Focus

1. A code fence with no language and no meta: the head must still render (label "Text") and Copy must still copy.
2. A title or href in fence meta containing spaces, `=` or quotes (`title="a b=c.ts"`): parsed whole, not split.
3. Two footnote markers a line apart: margin notes must not overlap; the second is pushed below the first plus the gap.
4. A post slug whose hash lights the minimum four dots: the accent dot must be one of the lit ones, never an unlit cell.
5. Copy refused by the clipboard (permission denied, insecure context): no thrown error, the button stays usable and does not claim "Copied".

Each is pinned by a test in the task that owns it: 1 and 2 by `codeMeta.test.ts` (Task 4), 3 by `placeNotes.test.ts` (Task 5), 4 by `glyph.test.ts` (Task 1), 5 by `clipboard.test.ts` (Task 4).

---

### Task 1: `lib/glyph.ts`, shared by sections and posts

**Files:**
- Create: `lib/glyph.ts`, `lib/glyph.test.ts`
- Modify: `components/layout/SectionGlyph.tsx` (delete its local `glyph()`, import from `lib/glyph.ts`)

**Interfaces:**
- Produces: `glyph(label: string): boolean[]` (9 cells, row-major, 4 to 7 lit; byte-for-byte the current `SectionGlyph` algorithm). `glyphAccent(slug: string): number` (index 0 to 8 of one lit cell, from a second FNV-1a hash of `slug + "!"`, taken modulo the lit count and mapped to that lit cell).

- [ ] **Step 1: Write the failing tests** in `lib/glyph.test.ts`:
  - `glyph keeps the section patterns`: for labels `"Work"`, `"Writing"`, `"Projects"`, `"Currently"`, `"Say hi"` the output equals a snapshot taken from the current `SectionGlyph` code before it moves (record with `toMatchInlineSnapshot()` run against the old function first, so the move is provably a no-op).
  - `glyph lights four to seven dots`: for 200 generated strings (`"post-" + i`), `filter(Boolean).length` is between 4 and 7.
  - `glyphAccent is a lit cell`: for the same 200 strings, `glyph(s)[glyphAccent(s)] === true`.
  - `glyphAccent is stable`: `glyphAccent("building-a-nudge-service")` called twice returns the same value.
- [ ] **Step 2: Run** `npx vitest run lib/glyph.test.ts`. Expected: FAIL, module not found.
- [ ] **Step 3: Implement** `lib/glyph.ts` (move the FNV-1a code and its doc comment verbatim; add `glyphAccent`). Point `SectionGlyph.tsx` at it.
- [ ] **Step 4: Run** `npx vitest run lib/glyph.test.ts`. Expected: PASS.
- [ ] **Step 5: Commit** `git add lib/glyph.ts lib/glyph.test.ts components/layout/SectionGlyph.tsx && git commit -m "Move the section glyph hash into lib/glyph and add a post accent"`

### Task 2: `PostGlyph` on the list and at the top of a post

**Files:**
- Create: `components/blog/PostGlyph.tsx`
- Modify: `components/BlogPosts.tsx`, `app/blogs/[slug]/page.tsx:129-140` (the `image` banner), and the stale comment at `app/blogs/[slug]/page.tsx:35-46`

**Interfaces:**
- Consumes: `glyph`, `glyphAccent` (Task 1).
- Produces: `<PostGlyph slug: string, className?: string />`, a server component, `aria-hidden`, an 8:5 `rounded-lg bg-elevated` box with an SVG `viewBox="0 0 160 100"`.

- [ ] **Step 1: Implement `PostGlyph`.** The 3x3 glyph sits lower left: cell size 11 units, gap 6, left and bottom inset 16. Lit dots `fill-foreground` at opacity .85, unlit at .1, the `glyphAccent` cell `fill-signal` at full opacity. Circles, no strokes.
- [ ] **Step 2: Blog list.** In `BlogPosts.tsx` each row gets a `PostGlyph` 96px wide before the title from `sm` up (hidden below `sm`, where the row stacks). Keep the existing `home-link` / `home-link-label` treatment, date and reading time.
- [ ] **Step 3: Post top.** Replace the `image` banner with `<PostGlyph slug={post.slug} className="mt-8 w-full" />`. Keep `metadata.image` feeding `blogPostingLd`; rewrite the comment to say the banner is the glyph and `image` feeds only the schema.
- [ ] **Step 4: Verify** `npm run lint && npx tsc --noEmit`. Expected: no errors.
- [ ] **Step 5: Commit** `git commit -am "Show each post's glyph in the blog list and at the top of the post"` (add the new file first).

### Task 3: The post's `/og` card carries its glyph

**Files:**
- Modify: `lib/seo.ts` (`ogUrl`), `app/og/route.tsx`, `app/blogs/[slug]/page.tsx` (the `ogUrl` call)
- Create: `lib/seo.test.ts`

**Interfaces:**
- Consumes: `glyph`, `glyphAccent` (Task 1).
- Produces: `ogUrl(p: { title; subtitle?; type?; label?; meta?; glyph?: string })`. Versions come from `const OG_VERSION: Record<string, string> = { home: "10", post: "10" }` with `"9"` as the default for every other type, so only post cards change cache keys.

- [ ] **Step 1: Write the failing tests** in `lib/seo.test.ts`:
  - `post cards get their own version`: `new URL(ogUrl({ title: "t", type: "post" })).searchParams.get("v") === "10"`.
  - `other cards keep version 9`: same with `type: "project"` gives `"9"`; no type gives `"9"`; `type: "home"` gives `"10"`.
  - `glyph travels as a param`: `ogUrl({ title: "t", type: "post", glyph: "truffy-agent" })` has `glyph=truffy-agent`; without `glyph` the param is absent.
- [ ] **Step 2: Run** `npx vitest run lib/seo.test.ts`. Expected: FAIL on the version and glyph assertions.
- [ ] **Step 3: Implement** the version map and the `glyph` param in `ogUrl`; pass `glyph: post.slug` from the post page.
- [ ] **Step 4: Draw it in `app/og/route.tsx`.** When `glyph` is present, render the 3x3 glyph as nine absolutely positioned Satori divs (14px circles, 8px gap) just above the meta line, left aligned with the title. Lit dots `rgba(255,255,255,0.9)`, unlit `rgba(255,255,255,0.18)`, the accent `#22c7ad`. Everything else on the card stays.
- [ ] **Step 5: Run** `npx vitest run lib/seo.test.ts`. Expected: PASS. Then `npm run build`. Expected: success.
- [ ] **Step 6: Commit** `git commit -am "Add the post glyph to its link preview card"` (add `lib/seo.test.ts`).

### Task 4: Code blocks get a head, Copy and the site's colours

**Files:**
- Create: `lib/blog/codeMeta.ts`, `lib/blog/codeMeta.test.ts`, `lib/clipboard.ts`, `lib/clipboard.test.ts`, `components/blog/CodeBlock.tsx`, `components/blog/CopyButton.tsx` (`"use client"`)
- Modify: `components/common/mdx.tsx` (add the remark plugin to `remarkPlugins`, map `pre` to `CodeBlock`), `app/globals.css` (scoped rules)

**Interfaces:**
- Produces:
  - `parseCodeMeta(meta: string | null | undefined): { title?: string; href?: string }`: reads `key="value"` or `key=value` pairs; quoted values keep spaces, `=` and the other quote style.
  - `languageLabel(className: string | undefined): string`: `language-ts`/`tsx` → `"TypeScript"`, `js`/`jsx` → `"JavaScript"`, `bash`/`sh`/`shell` → `"Bash"`, `json` → `"JSON"`, `sql` → `"SQL"`, `css` → `"CSS"`, `rust` → `"Rust"`, `python`/`py` → `"Python"`, `output` → `"Output"`, anything else or none → `"Text"`.
  - `remarkCodeMeta()`: a remark plugin that, for every `code` node with `meta`, sets `node.data.hProperties["data-meta"] = node.meta`.
  - `<CodeBlock>`: the `pre` override; reads the child `code`'s `className` and `data-meta`, renders `<figure class="code">` with a head (`title` linked to `href` with "↗" when both are present, `title` alone as text, else `languageLabel`) and `<CopyButton text={raw source} />`.
  - `writeClipboard(text: string): Promise<boolean>` in `lib/clipboard.ts`: `true` after `navigator.clipboard.writeText` resolves; `false` when `navigator`, `navigator.clipboard` or `writeText` is missing or the call rejects. Never throws.
  - `<CopyButton text: string />`: follow `components/common/CopyEmailTrigger.tsx`: `IconSwap` from Phosphor `Copy` to `Check`, label "Copy" then "Copied" held for `COPY_HOLD_MS` (`lib/motion/copy`), a polite status region, timers cleared on unmount. On `false` from `writeClipboard` it stays "Copy".

- [ ] **Step 1: Write the failing tests** in `lib/blog/codeMeta.test.ts`:
  - `parses a quoted title and href`: `parseCodeMeta('title="lib/a b=c.ts" href="https://x.dev/a#L1-L4"')` deep-equals `{ title: "lib/a b=c.ts", href: "https://x.dev/a#L1-L4" }`.
  - `parses bare values`: `parseCodeMeta("title=dismiss.ts")` gives `{ title: "dismiss.ts" }`.
  - `empty meta`: `parseCodeMeta(undefined)` and `parseCodeMeta("")` give `{}`.
  - `labels languages`: `languageLabel("language-tsx") === "TypeScript"`, `languageLabel("language-sh") === "Bash"`, `languageLabel("language-output") === "Output"`, `languageLabel(undefined) === "Text"`.
  - In `lib/clipboard.test.ts` (stub `globalThis.navigator` per test, restore after): `writeClipboard` resolves `true` when `writeText` resolves; `false` when it rejects; `false` with no `navigator.clipboard`; and never throws.
  - `plugin copies meta`: run `remarkCodeMeta()` on `{ type: "root", children: [{ type: "code", lang: "ts", meta: 'title="a.ts"', value: "x" }] }`; the code node's `data.hProperties["data-meta"] === 'title="a.ts"'`; a code node without meta gets no `data`.
- [ ] **Step 2: Run** `npx vitest run lib/blog/codeMeta.test.ts lib/clipboard.test.ts`. Expected: FAIL, modules not found.
- [ ] **Step 3: Implement** `lib/clipboard.ts` and `lib/blog/codeMeta.ts` (walk the tree with a small recursive visit; do not add `unist-util-visit` unless it is already a direct dependency).
- [ ] **Step 4: Run** the test. Expected: PASS.
- [ ] **Step 5: Wire it.** Add `remarkCodeMeta` after `remarkGfm` in `CustomMDX`; map `pre: CodeBlock`. The `Code` component and its `language-text` passthrough stay; a fence marked `output` also passes through unhighlighted (extend that check).
- [ ] **Step 6: Style it** in `app/globals.css`, all under `.post-prose`: `figure.code` 1px `--border`, 12px radius, `--card` background; head row Plex Mono `text-xs` muted, a `--line-soft` rule under it; `pre` inside it loses its own border and radius; `figure.code[data-lang="output"]` on `--elevated`. Under `.post-prose` only, set `--sh-keyword: var(--signal)`, `--sh-comment: hsl(var(--subtle))` (italic via `.sh__token--comment`), and every other `--sh-*` to `hsl(var(--foreground))`. Read how the existing `--sh-*` tokens are declared (`app/globals.css:68-81`) and match their form.
- [ ] **Step 7: Verify** `npm run lint && npm run build`. Expected: success.
- [ ] **Step 8: Commit** `git commit -m "Give post code blocks a file head, Copy and the site palette"` (add the new files).

### Task 5: Post type, tables, notes in the margin, the TOC on the left

**Files:**
- Create: `lib/blog/placeNotes.ts`, `lib/blog/placeNotes.test.ts`, `components/blog/Sidenotes.tsx` (`"use client"`)
- Modify: `app/blogs/[slug]/page.tsx` (`<article className="prose post-prose mt-8">`, mount `<Sidenotes />` after the article), `components/common/StickyScrollSpyTOC.tsx:51` (`right-6` → `left-6`), `app/globals.css`

**Interfaces:**
- Produces:
  - `placeNotes(items: { anchor: number; height: number }[], gap: number): number[]`: input in document order (anchor = the marker's top, in px from the article's top); returns each note's top: `max(anchor, previousTop + previousHeight + gap)`.
  - `<Sidenotes />`: from `(min-width: 1280px)` only, reads the GFM footnote section (`section[data-footnotes]` inside `.post-prose`), clones each note into an absolutely positioned `<aside aria-hidden>` column to the right of the measure, places them with `placeNotes(…, 16)`, re-places on resize through a `ResizeObserver` on the article, and adds a class to the article that hides the end section on wide screens. Without JavaScript, or below 1280px, the end section is the endnotes.

- [ ] **Step 1: Write the failing tests** in `lib/blog/placeNotes.test.ts`:
  - `keeps notes at their markers when they fit`: `placeNotes([{ anchor: 0, height: 40 }, { anchor: 200, height: 40 }], 16)` equals `[0, 200]`.
  - `pushes an overlapping note down`: `placeNotes([{ anchor: 100, height: 80 }, { anchor: 120, height: 40 }], 16)` equals `[100, 196]`.
  - `pushes in a chain`: three notes at anchors 0, 10, 20 with height 50 give `[0, 66, 132]`.
  - `empty input`: `placeNotes([], 16)` equals `[]`.
- [ ] **Step 2: Run** `npx vitest run lib/blog/placeNotes.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement** `placeNotes`. Run the test. Expected: PASS.
- [ ] **Step 4: Implement `Sidenotes`** as specified in Interfaces. Note text DM Sans `text-sm` in `--muted-foreground`; its number in Plex Mono `text-xs` in `--signal`. The column is 200px wide, 40px right of the measure.
- [ ] **Step 5: Type and tables CSS**, under `.post-prose`: body `text-lg` with line height 1.7; h1 `text-3xl`, h2 `text-xl`, h3 `text-lg` semibold; inline `code` (not inside `pre`) Plex Mono 0.875em on `--elevated`, 1px `--border`, 5px radius; footnote references (`sup a[data-footnote-ref]`) Plex Mono `text-2xs` in `--signal` with no underline; tables: heads Plex Mono `text-2xs` uppercase with `tracking-label` in muted, a `--border-strong` rule under the head row, `--line` between rows, no zebra, no outer box. The post title outside the article (`app/blogs/[slug]/page.tsx`) moves to `text-3xl`; the meta line (date, reading time) to Plex Mono `text-xs` muted with tabular numerals.
- [ ] **Step 6: TOC.** Change `right-6` to `left-6` in `StickyScrollSpyTOC.tsx` and mirror any right-anchored detail inside it (alignment, the side its rail or popover opens to). Check `/coffee`, the other page that uses chapters, keeps working (`MobileChapters` below 1280px is untouched).
- [ ] **Step 7: Verify** `npm test && npm run lint && bash scripts/verify-simplification.sh && npm run build`. Expected: all pass.
- [ ] **Step 8: Commit** `git commit -m "Set post type and tables, move notes to the margin and the contents to the left"` (add the new files).

### Task 6: Write it down and hand off

**Files:**
- Modify: `docs/design-system.md` (a short "Blog posts" section: `post-prose` scope, the code-fence meta syntax, notes, tables, `PostGlyph`), `CLAUDE.md` (one bullet under "Other conventions": the blog kit, its spec and plan paths, the `post-prose` scope and the left TOC), `docs/HANDOFF.md`
- No `data/agent-memory.md` change: no portfolio fact changed.

- [ ] **Step 1: Write the docs** above. No em-dashes.
- [ ] **Step 2: Full gate** `npm test && npm run lint && bash scripts/verify-simplification.sh && npm run build`. Expected: all pass.
- [ ] **Step 3: Handoff** in `docs/HANDOFF.md`: what Part 1 shipped and how it was verified (commands and results), open findings, and the next step: "Write the Part 2 (figures) plan from spec section 3 and 6."
- [ ] **Step 4: Commit** `git commit -am "Document the blog kit basics and hand off to the figures part"`.
