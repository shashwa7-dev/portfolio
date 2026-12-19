# Blog kit: one way every post looks

Date: 2026-12-18. Status: approved by Shashwat on 2026-12-18 ("audit it properly and fix any bug and proceed"); the builder-check questions were settled as the calls marked below.
Mockups: `.superpowers/brainstorm/73782-1797604130/content/` (`blog-kit.html`, `thumbs-v2.html`, `approaches.html`; git-ignored, kept locally).

## Why

The three posts each look like they came from a different site: the nudge post draws two of its diagrams as ASCII in `text` fences, the faces post uses canvas renders, the Truffy post (2025) uses old project screenshots. Their frontmatter `image` (a made-up webp, a portrait crop, an old project jpg) drives only the banner at the top of a post and the `BlogPosting` schema: neither the `/blogs` list nor the homepage Writing rows show any thumbnail today (the comment in `app/blogs/[slug]/page.tsx` saying the index draws it is out of date). Shashwat wants one house style for everything a post can hold (type, spacing, icons, illustrations, charts, diagrams, demos, code, artifacts) and one simple, consistent thumbnail per post, so future posts can read like the reference article he shared (the Agave IP-echo bug write-up: plain mono diagrams on a paper card, one accent mark, numbered captions that state the takeaway, code blocks with a file head and Copy, notes in the margin, before/after and timeline tables).

## Goals

- A post written with the kit looks like the rest of the site and like every other post, in light and dark.
- A figure costs a few lines of MDX, never a hand-drawn phone variant.
- A new post gets its thumbnail and link-preview art with no drawing.
- The rules are written down as a repo skill, so later posts (and agents writing them) follow them by default.

## Non-goals

- No redesign of the blog index or the post page layout beyond what the kit needs.
- No new fonts, no new icon package, no new colour.
- No diagram tool (Mermaid, D2) and no charting library.
- No rewrite of post copy beyond what moving a post onto the kit needs.

## Anti-goals (a failure even if it works)

- A second accent colour, amber, or any literal hex inside a post or a figure.
- Figures whose text shrinks to unreadable on a phone.
- Motion that replays on every scroll, or that moves under reduced motion.
- Illustrated thumbnails that need someone to draw something per post.

## Constraints (from CLAUDE.md and the repo)

- Type: DM Sans for prose, IBM Plex Mono for metadata, labels, code and figure text (never a sentence of prose), Doto 900 only for numerals and titles. Sizes from the Tailwind scale; no `text-[Npx]`.
- Colour: the site tokens only (`--foreground`, `--elevated`, `--border`, `--line`, `--signal`, ...). Spearmint `--signal` is the one accent.
- Motion: durations and easings come from `lib/motionVariants.ts` and their CSS mirrors in `app/globals.css`; no literal easings or durations in components. Reduced motion shows the finished state.
- Emphasis is `<strong>`; underlines belong to links. No em-dashes in any copy.
- Icons: `@phosphor-icons/react/ssr` for UI, `simple-icons` via `StackIcon` for brands.
- GIFs stay GIFs (`unoptimized` on `next/image`).
- Nothing outside `components/home/` imports from `components/home/` (verify check C35).
- `scripts/verify-simplification.sh`, `npm run lint`, `npm test` and `npm run build` must pass.
- `/og` images are cached as immutable. `ogUrl` (`lib/seo.ts`) has one version, `"9"`, for every card but home (`"10"`): give the post card its own version instead of bumping every card (see 8).
- `data/agent-memory.md` changes only if portfolio facts change (they should not here).

## Approaches considered

1. **Our own components in the repo** (picked). `Sequence`, `Flow`, `Grid` and `Bars` are server components fed with plain data; each draws a wide and a phone SVG from the same data, in tokens, with the draw-in. Most work up front; every later figure is cheap and identical in style. One-off figures still fall back to hand SVG inside the shared `Figure` frame.
2. **Hand-drawn SVG files per figure** with shared class names and a lint script (the MengTo skills' method). Quick to start, but every phone variant is drawn twice, small drifts creep in, and an SVG served as `<img>` cannot follow the theme.
3. **Mermaid or D2.** Fastest to author, but generic looking, hard to restyle to ink plus one accent, no phone layout, heavy dependency. Ruled out.

Shashwat picked 1 on 2026-12-18 (approaches screen). Two third-party skills were reviewed and rejected: MengTo `illustration-flat` (its own five-colour palette and cartoon people break the one-accent rule; its method of parts kit + palette lint + render sheet is borrowed for the `blog-kit` skill) and superdesign `rea-growth` (a paid growth-teardown tool, unrelated).

## The kit (as shown on `blog-kit.html` and accepted)

### 1. Type and spacing
- **Scope (my call):** posts only. `.prose` is shared with the case studies (`StudyBody`, `prose work-story`), which keep their 14px `text-reading`. The post page's `<article>` gets an added `post-prose` class, and every new rule in this kit is scoped under it, so case studies and work pages do not change.
- Body DM Sans `text-lg` (15 to 17px, about 16 on desktop), line height 1.7, at the existing `--measure` (704px reading width). Title `text-3xl` (30px; the mockup's 34 has no key and does not earn one), h2 `text-xl` (20), h3 `text-lg` semibold. No new scale keys.
- **Changed 2026-12-19 (Shashwat, from a side-by-side):** the 17px body read bigger than the rest of the site, so posts now use the prose's own type like every work page: body `text-reading` (14px on 24px), title `work-title`, h2 and h3 at body size, semibold, h2 ruled.
- Post meta (date, reading time, first tag) in Plex Mono 12, muted, tabular numerals.
- Inline code in Plex Mono at 0.875em on `--elevated` with a 1px `--border` and a 5px radius.
- Vertical rhythm stays in the existing `.prose > * + *` rules; figures, code and tables get the larger gap the prose already gives `pre`/`figure`.

### 2. Notes
- Written as GFM footnotes (`[^1]`), already parsed by `remark-gfm`.
- From 1280px each note sits in the right margin level with its marker; below that they collect at the end of the post as endnotes with back links.
- Markers are small mono superscripts in `--signal`.
- **Placement (my call):** the table of contents (`StickyScrollSpyTOC`, today `fixed right-6` from `xl`) moves to the left margin (`left-6`), and the notes take the right, as in the reference. Notes are placed by a small client component that measures each marker and sets the note's top, pushing a note down when it would overlap the one above; with no JavaScript they stay as endnotes. Below 1280px nothing changes position: GFM's footnote section at the end is the endnotes, styled.
- **Look (my call):** plain, not `MarginNote`. Note text DM Sans 13px muted, its number in Plex Mono in `--signal`. `MarginNote`'s handwritten Caveat stays the homepage's aside device.

### 3. Figures
- **Shared frame (my call):** the card style moves out of `components/case-study/FigureFrame.tsx` (`FIGURE_CARD`) into one shared module both kits import, so a blog figure and a case-study figure are the same card. The case studies' `FigureFrame`, `LoopFigure` and `ChoiceFigure` keep their behaviour: no numbering, no draw-in. `lib/figures` and `lib/iso` (the case-study drawing kits) are not reused; the blog's four kinds are diagrams, not machine drawings.
- `Figure`: the blog's frame. The shared card (`rounded-lg bg-elevated`), no border; the figure caption below in 13px muted DM Sans starting with a mono "Figure N:" (numbered in page order automatically, like `.section-no`). Captions state the takeaway, not the picture.
- Four data-driven kinds, each rendering a wide SVG (shown from the `sm` breakpoint) and a narrow SVG (below it) from one prop set:
  - `Sequence`: actors across the top, lifelines, ordered messages (solid, dashed for "maybe/async"), optional second line per message.
  - `Flow`: numbered boxes ("01", "02") joined by arrows, with optional branch boxes; on phones the row turns into a column. (2026-12-19: replaced by steps down a rail with lanes, in HTML; see `2026-12-19-flow-steps-design.md`.)
  - `Grid`: one square per unit, a count and a highlighted subset.
  - `Bars`: horizontal bars with value labels, one highlighted bar. Check the `dataviz` skill for form and contrast.
- Paint: lines and text in `--foreground` (lifelines at 25% opacity, secondary text at 62%, labels at 50%), box fill `--elevated`, the accent element in `--signal`, exactly one accent idea per figure. Text in Plex Mono, never below 11px at rendered phone width.
- Draw-in: lines stroke on (`pathLength=1`, dashoffset), labels fade, staggered in data order; plays once when the figure first scrolls into view (IntersectionObserver in one small client wrapper, or CSS `animation-timeline: view()` with a JS fallback, builder's call). Under reduced motion, and without JavaScript, the finished figure shows. Durations and stagger come from new named tokens in `lib/motionVariants.ts` and `app/globals.css`.
- Each SVG has `role="img"` and a `<title>` from a required `title` prop.
- Zoom-on-click (from the reference) is **not** in scope.

### 4. Code
- Every fenced block gets a head row: a file name (`title="lib/nudges/dismiss.ts"`), linked to its source lines with "↗" when `href` is given, otherwise the language name ("Bash", "TypeScript", "Text"); a Copy button on the right (Phosphor copy icon, label changes to "Copied").
- Highlighting stays `sugar-high`, recoloured to the site palette: keywords in `--signal`, comments in `--subtle` italic, everything else ink. The existing `language-text` passthrough stays.
- (2026-12-19, Shashwat, from mockups in the companion: this overrides the one-accent rule for code only.) Code takes JetBrains' colour roles tuned to the site: keywords `--signal`, strings terracotta, numbers and constants ink-blue, properties plum, punctuation and comments receding, with dark values; and the code (blocks and inline) is set in Fira Code, loaded only where posts render. Code heads, figures and the rest of the site keep Plex Mono and the one accent.
- A fence marked `output` renders as a terminal-output block on `--elevated`.
- How the title and href reach the component (fence meta string via a small remark plugin, or a `<Code title href>` MDX component) is the builder's call; fence meta is preferred so posts stay plain Markdown.

### 5. Tables
- Two sanctioned patterns: before/after (Behaviour, Before, After) and timeline (Date, Event). Mono uppercase 11px heads, hairline rows in `--line`, no zebra stripes or boxes. A cell may take the accent to mark the winner. Existing `.table-scroll` wrapper stays. (2026-12-19: Shashwat picked the accent over plain bold from a side-by-side; the author bolds the cell, `**70%**`, and `.post-prose td strong` paints it `--signal`.)

### 6. Demos and media
- Video, GIF and stills share one frame: `--elevated`, 1px `--border`, 12px radius, always a numbered caption ("Video 1:", "Image 1:").
- Short loops reuse `components/case-study/LoopVideo` behaviour (muted, plays in view, still under reduced motion); before/after reuses `CompareSlider`. If these need lifting out of `components/case-study/` to share, move them to `components/media/` and update imports.
- Long demos show a poster and play on tap with controls.
- GIFs stay GIFs.
- A small mono chip on the frame says what it is ("loop · 6s").

### 7. Icons
- Phosphor regular, 14 to 16px, muted, for UI inside a post (copy, external, play, note). `simple-icons` only where a post names a tool. Diagrams carry no icons, only words.

### 8. Thumbnails: the big glyph (picked on `thumbs-v2.html`)
- The 3x3 dot glyph from `components/layout/SectionGlyph.tsx`, hashed from the post slug with the same FNV-1a function, drawn large in the lower left of an 8:5 `--elevated` card. Lit dots in ink at 85%, unlit at 10%, and one lit dot in `--signal` chosen by a second hash of the slug.
- Move the hash into `lib/glyph.ts` (pure, tested) and have `SectionGlyph` and the new `PostGlyph` share it.
- Shown in three places: beside each row of the `/blogs` list (new: the list has no thumbnail today), at the top of the post (replacing the `image` banner), and on the post's `/og` card. The homepage Writing rows stay text-only.
- **The `/og` card (my call):** keep the one site card (flight photo, dark gradient, white title, logo lower right) so every link preview still matches; a post card adds its glyph above the meta line at the lower left, dots in paper white (lit 90%, unlit 18%) and the accent dot in the dark theme's spearmint `#22c7ad`, which holds on the dark gradient. `ogUrl` takes a new optional `glyph` param (the post slug); the route hashes it with `lib/glyph.ts`. Versions become a per-type map so only `post` bumps. The `/blogs` index card has no slug and stays as it is.
- The frontmatter `image` field stops driving the banner. It may stay for the `BlogPosting` schema or be dropped; builder's call, documented in the post page.

### 9. The `blog-kit` skill
- `.claude/skills/blog-kit/SKILL.md`: which component for which idea, caption rules, figure paint rules, the code-block meta syntax, notes, tables, media, thumbnails, and a checklist.
- A check that fails on literal hex colours or `text-[Npx]` inside `app/blogs/posts/*.mdx` and `components/blog/`, added to `verify-simplification.sh` as a new numbered check.
- Borrow the method from MengTo's skills (MIT): a short "failure modes" list and a verify list.

## Plan shape

Four parts, each its own session with a handoff:

1. Basics: type and spacing, code head and Copy, notes layout, tables, `lib/glyph.ts`, `PostGlyph` on the list, post top and `/og`.
2. Figures: `Figure`, `Sequence`, `Flow`, `Grid`, `Bars`, motion tokens, media frame.
3. Posts: move the three posts onto the kit; the nudge post's ASCII diagrams become figures.
4. The `blog-kit` skill and its verify check.

## Left to the builder

- Exact component APIs and prop names, as long as a figure is data in MDX.
- How code-fence meta reaches the component.
- The draw-in trigger mechanism and the exact token values (within the existing motion budget).
- Whether `LoopVideo` / `CompareSlider` move to a shared folder.

## Calls made after the builder check

Shashwat asked for these to be settled without another round. Each is marked "my call" above; change any before part 1 starts.

1. Kit type rules scoped to posts (`post-prose`); case studies unchanged.
2. TOC moves to the left margin; notes in the right margin from 1280px, endnotes below.
3. Notes are plain text, not the handwritten `MarginNote`.
4. One shared figure card for both kits; case-study figures keep their behaviour.
5. The post `/og` card keeps the site card and adds the glyph; only the post card's version bumps.
6. Body `text-lg`, title `text-3xl`, no new scale keys.
