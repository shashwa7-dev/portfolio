# Creative section Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build `/creative` and `/creative/good-kid` to match the approved mockup.

**Architecture:** One typed record per film in `lib/creative/`, holding an ordered list of sections. `FilmPage` lays any record out; the index, the sitemap and the markdown version read the same records. Four client parts: video, song row, the existing wipe slider, painting. The painting's engine is a separate module, loaded when the section is near.

**Tech Stack:** Next.js 16 App Router, React 19, TypeScript, Tailwind 4 with one CSS module, vitest.

**Spec:** `docs/superpowers/specs/2026-12-24-creative-section-design.md`. Words and look: `film-page-v47.html` (path in the spec).

## Global Constraints

- No em-dashes, no lyrics, no claim that is not in the film's log. Copy comes from the mockup word for word.
- Headings carry a `type-*` role. The film's three large sizes are `--film-title`, `--film-heading` and `--film-say`, set only in `components/creative/Creative.module.css`.
- Film colours are fixed: ink `#0d0c0b`, yellow `#f4b400`, grey `#c2bfba`. Everything else uses the site's tokens.
- Nothing loads from YouTube before the click.
- Homepage first load does not grow.
- Never commit, push or publish without Shashwat's yes, so the plan has no commit steps.

## Review Focus

- A film slug that does not exist: 404 in HTML and in markdown.
- A tap on the canvas while scrolling on a phone: an up or down swipe scrolls and leaves no paint.
- The window is resized after painting: the strokes stay, in place.
- "Start over" during a throw: nothing lands afterwards.
- Reduced motion: a throw lands at once, no splash, no smooth scroll.

---

### Task 1: Records, pictures, markdown, routes' data

**Files:** Create `lib/creative/{types,slugs,index,good-kid,goodKidSound,markdown}.ts`, `lib/creative/creative.test.ts`, `public/creative/good-kid/*.webp`, `public/creative/stroke-{1,2}.svg`. Modify `lib/siteLinks.ts` and its test, `lib/commandData.ts`, `app/sitemap.ts`, `proxy.ts`, `lib/seo.ts`.

**Interfaces, produces:** `films: TFilm[]`, `getFilm(slug): TFilm | undefined`, `CREATIVE_SLUGS: string[]`, `filmMarkdown(film): string`, `soundBars(sound: TSound): { song: number; state: "clear" | "muffled" | "none"; height: number }[]`, `videoLd(film)`.

- [ ] Test: slugs match the records; 240 bars, songs 1 to 9 in order; every picture file exists; every alt filled; no em-dash in any string; markdown holds the title, every section title, every song and the fan film note; the yellow question and the paintbrush line each appear once.
- [ ] Write the records, convert the pictures to WebP, wire the links. `npx vitest run lib/creative lib/siteLinks.test.ts` passes.

### Task 2: The film page

**Files:** Create `components/creative/{FilmPage,FilmVideo,SongRow,QuietRules,Shot}.tsx`, `Creative.module.css`, `app/creative/[slug]/page.tsx`, `app/creative/[slug]/markdown/route.ts`. Modify `CompareFrame.tsx` (`logo`, `caption` optional), `Breadcrumbs.tsx` (`className`).

**Interfaces, consumes:** Task 1. **Produces:** `FilmPage({ film })`.

- [ ] Build each section kind; `tsc` and lint pass; the page renders in `npm run dev` like the mockup.

### Task 3: The painting

**Files:** Create `lib/creative/paint/{colour,brush,marks,toss,engine}.ts`, `paint.test.ts`, `components/creative/{PaintClose,Bucket}.tsx`.

**Interfaces, produces:** `mix(hex, k)`, `isDark(hex)`, `seeded(n)`; `planToss({ from, velocity, size, width, height, colour, random }): TPlan`; `startPainting(parts): TPainter` with `setColour`, `setMode`, `splash`, `pickUp`, `clear`, `destroy`.

- [ ] Test: `isDark` true for `#7a55c7`, false for the six; `seeded` repeats; a still release pours (no streaks, lands under the bucket); a fast swing throws in its own direction, with streaks, further when faster.
- [ ] Port the mockup's engine onto these parts; the engine cancels its frames and listeners in `destroy`.

### Task 4: The Creative page and the documents

**Files:** Create `app/creative/page.tsx`. Modify `public/.well-known/llms.txt`, `app/markdown/route.ts`, `data/agent-memory.md`, `docs/design-system.md`, `CLAUDE.md`.

- [ ] Index lists `films`; documents updated in the same change.

### Task 5: Checks

- [ ] `npm test`, `npx tsc --noEmit`, `npm run lint`, `scripts/verify-simplification.sh`, `npm run build`, both bundle scripts.
- [ ] Both pages in light and dark at 375, 768, 1280 and 1920: no sideways scroll, no console errors, the video plays, no YouTube request before the click, both paint modes work.
- [ ] Fresh review of the whole change.

## Built (2026-12-24)

All five tasks are done, plus two asks made while building: one bar at the painting's foot (Brush it, Throw it, Start over), and the newest film pinned on the homepage (`components/home/Pinned.tsx`, `lib/pins.ts`). A fresh review found eight problems, all fixed. Not tested on a real phone or in Safari.
