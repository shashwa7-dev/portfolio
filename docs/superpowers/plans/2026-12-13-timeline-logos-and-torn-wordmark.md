# Timeline logos and torn wordmark Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox syntax for tracking.

**Goal:** Identify five brands on the timeline and tear the left of offcod8.

**Architecture:** Resolve sources in buildTimeline and generate small images offline. Render SVG dots and a duplicated CSS track in Matrix, and mask two server-rendered text layers in Wordmark.

**Tech Stack:** Next.js, React, SVG, Sharp, Vitest

**Spec:** ../specs/2026-12-13-timeline-logos-and-torn-wordmark-design.md

## Global Constraints

Keep the key, strip, hero height and fit unchanged. No added client JS, 274185 bytes maximum. Use range syntax at 1024px, motion tokens and no em dashes.

### 1. Resolve and resize logos

- [x] In lib/homepage/timeline.test.ts assert real().dots.filter(d => d.logos?.length) gives the five spec positions and names. Run npx vitest run lib/homepage/timeline.test.ts to see missing logos.
- [x] Add partners?: string[] to lib/workData.ts, resolve via lib/clients.ts for lib/stats.ts and lib/homepage/timeline.ts. Set icon in lib/projectsData.ts. Carry logos?: {name:string, img:string}[] through merged ships and the first ShopOS span cell. Keep Now priority.
- [x] Generate public/home/logos with scripts/home-logos.mjs using sharp(source).resize(96,96).webp(). Compare bytes against real dot sources in Vitest. Rerun the test.

### 2. Draw and animate

- [x] Test six SVG images and two five-name runs in server markup. Pin duration.logoDrift and --duration-logo-drift in lib/homepage/tokens.test.ts.
- [x] In components/home/Matrix.tsx keep .lit metadata on g, centre images at offsets +/-4.2 for pairs. Render a masked decorative track before the matrix. In app/globals.css use ticker-drift, pause on timeline hover, idle and :has(.strip[data-paused]), disable under reduced motion. Mirror seconds in lib/motionVariants.ts. Verify with npx vitest run lib/homepage.
- [x] Record the desktop exception in both CLAUDE.md locations. Confirm the existing accessible titles and agent memory name both partners.

### 3. Tear and verify

- [x] Pin displacement, clipping and masks in lib/homepage/wordmark.test.ts. Run npx vitest run lib/homepage/wordmark.test.ts before and after.
- [x] In components/home/Wordmark.tsx copy #tear from wordmark-c.html, scale displacement in bounding box units. In app/globals.css overlay the copy with position:absolute and inset:0, fade clean in at 22%-48% and torn out at 30%-52%. Clip the cell.
- [x] Run npm test, npx tsc --noEmit, npm run lint, bash scripts/verify-simplification.sh, npm run build and bash scripts/home-first-load.sh. Record remaining visual checks in docs/HANDOFF.md.
