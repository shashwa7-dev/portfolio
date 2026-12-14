# Homepage on a grid (phase 2) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the homepage with the hairline-grid design (first screen, dot-matrix timeline, grid sections), move the global footer to the new design, hide the dock on the homepage's first screen, and lay it all out for phones from 320px, as one PR on `homepage-grid`.

**Architecture:** Everything that can be pure is a tested module under `lib/homepage/` (month parsing, year glyphs, timeline dots, stat evidence, grid maths, copy). The first screen is a server-rendered CSS grid (`components/home/Hero.tsx`) with static SVG for the timeline and the wordmark, plus small client islands for pointer behaviour, the hologram tilt, copy buttons, the clock, the strip's pause and the dock. Homepage sections share one server component (`HomeSection`) that reuses `SectionLabel`'s pieces. Type, colour, spacing and motion live as tokens in `app/globals.css`, `tailwind.config.ts` and `lib/motionVariants.ts`.

**Tech Stack:** Next.js 16 App Router, React 19, TypeScript, Tailwind CSS 4 (configured from `tailwind.config.ts`), vitest (node only), `@napi-rs/canvas` and `sharp` for the baked hologram.

**Spec:** `docs/superpowers/specs/2026-12-10-homepage-grid-design.md` (read it in full before Task 1). Code facts: `.superpowers/research/2026-12-10-homepage-grid-facts.md` (git-ignored, local; section numbers below refer to it as "facts §N"). Mockups: `docs/superpowers/specs/2026-12-10-homepage-grid/desktop.html` and `phone.html` (reference only; the spec wins where they differ).

## Global Constraints

- Desktop grid from **1024px**; phone layout from **320 to 1023px** with one scale `k = clamp(0.82, width / 390, 1.1)`; the badge only from **1280px** (`VARIANT_QUERY` unchanged).
- Accent token **`--signal`**: `#087068` light, `#22c7ad` dark. `--accent` (near-black ink on every Button) is not touched. On the homepage and the footer every amber use becomes `--signal`, margin notes included.
- Three faces on the homepage and footer: **Doto 900** only for stat numerals and section titles; **DM Sans** for words (desktop 14 / 16 / 18); **IBM Plex Mono** for metadata at desktop 12 only, never a sentence. Exceptions: the wordmark (DM Sans 600, tracking -0.045em) and "/ creatives" (DM Sans italic, 300 only where it renders at 28px or more, else 400).
- Spacing scale 8, 16, 24, 32, 48, 64 (times `k` on phones). Content measure is `--measure`; never write `760px`.
- Desktop columns at **0.303, 0.48, 0.582, 0.745** of the width; `base` at **45.5%** of the first screen's height; strip **11%**; `pad` **1.25%** of the width; first screen `100dvh`, min **640px**.
- Copy, exact: lede "I build interfaces that scale to millions and still feel hand-made."; role "Design engineer, Bengaluru"; strip "Open to work * Design engineering for AI and Web3 teams * Bengaluru, working worldwide * contact@shashwa7.in"; stats **1M+ users reached · 12+ products shipped · 5+ yrs building web apps** (from `lib/stats.ts`). No em-dashes anywhere.
- Every number, date and count comes from `lib/workData.ts`, `lib/projectsData.ts`, `lib/stats.ts`, `lib/currently.ts`, the blog posts or `lib/faqs.ts`; none is typed into a component. Never hard-code Dec 2026, 60 months or an org name in a rule.
- Repo rules (CLAUDE.md): no `text-[Npx]` (C01), no `tracking-[Nem]` (C02), no `transition-all` (C05), no `whileInView` (C08), never name anything `Marquee` (C13), no literal easings or durations in components (import tokens), Phosphor icons only from `@phosphor-icons/react/ssr`, every CTA on `components/ui/button.tsx` with no height override (C26, C27), `.dock-wrap` never takes `filter`, `opacity`, `mask` or `transform`, no live `filter: blur` on the hologram, `next/image` uses `loading="eager"` not `priority`.
- Rejected motion stays rejected: no section scroll reveals, count-ups or list staggers. The matrix boot is the one allowed entrance.
- Reduced motion stills: the matrix boot, the "now" pulse, the hologram (tilt and drift), the strip, the dock slide (fades instead) and the caption crossfade. The global reduce rule in `app/globals.css` strips transform transitions and collapses animations to one 0.01ms run, so every static state needs an explicit `animation: none` or opacity transition.
- The homepage's first-load JS must not grow (baseline recorded in Task 1, compared in Task 17).
- Verification is build, lint, typecheck, vitest and the repo scripts. No browser automation (Shashwat checks visuals himself; the overflow audit in Task 16 is a snippet he runs).
- Gates after every task: `npx tsc --noEmit` clean, `npm run lint` at 0 errors (18 warnings is the baseline), `npm test` green, `bash scripts/verify-simplification.sh` prints "All checks pass."
- Commits end with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. Do not push.

## Review Focus

1. **Clipboard refused** (plain http, permission denied, an old Safari): the copy buttons must not show the tick or announce "copied"; they announce "Couldn't copy. The address is contact@shashwa7.in" and keep the copy icon. Owned by Task 10 (pure announcer test plus a manual step).
2. **Data drift**: a ship dated in the future, a year-only date, two or three ships in one month, or an org with no end date (a new current job) must not crash or invent dots; the current org spans to "now" and the "now" dot sits over it. Owned by Task 3 tests.
3. **Year rollover and time zone**: on 1 Jan 2027 in IST (still 31 Dec in UTC) the matrix grows to 72 columns and spells "27" with no code change. Owned by Tasks 2 and 3 tests.
4. **The 1024px edge**: the narrowest desktop has an 79px "/ creatives" cell and a 261px index cell; the tag must drop to weight 400, nothing may overflow, and the badge cell stays empty paper until 1280. Owned by Task 6 (`fitTag` test plus the audit at 1024 in Task 16).
5. **Keyboard while the dock is hidden**: the hidden dock's buttons must be out of the tab order (not just transparent) and come back when it shows; visitors without JavaScript keep the dock. Owned by Task 14 (CSS precedent plus a manual step).

---

## Sessions

The plan is four session-sized chunks. At the end of each chunk, run the checkpoint: the gates, a review of the chunk's diff against this plan and the spec, an update to `docs/HANDOFF.md` (what is done and how it was verified, the next task number, open findings), and a commit. Start the next session with: `Read docs/HANDOFF.md first, then continue with Task N of docs/superpowers/plans/2026-12-10-homepage-grid.md.`

| Chunk | Tasks | Ends with |
|---|---|---|
| A. Foundations | 1 to 5 | tokens, pure modules, shared hologram, baked foil |
| B. Desktop first screen | 6 to 10 | the new first screen live on `/` (old sections still below) |
| C. Sections, footer, dock | 11 to 14 | the whole desktop homepage and footer |
| D. Phones and gates | 15 to 17 | phone layout, docs, agent memory, all gates |

## File map

Create:
- `lib/homepage/months.ts` (+ test): month parsing, indexing, formatting, IST "now".
- `lib/homepage/glyphs.ts` (+ test): 5x7 digits 0 to 9 and year glyph cells.
- `lib/homepage/timeline.ts` (+ test): every dot of the matrix, the hidden list, the counts.
- `lib/homepage/evidence.ts` (+ test): the spotlight evidence lines.
- `lib/homepage/grid.ts` (+ test): grid fractions, ink fitting, cell and focus hit-testing.
- `lib/homepage/content.ts` (+ test): lede, role, strip phrases, index rows, copy announcements.
- `lib/homepage/tokens.test.ts`: colour contrast, token mirrors, type scale keys.
- `lib/clock.ts` (+ test): "10:42 IST".
- `lib/holo.ts` (+ test): shared foil maths and the foil recipe as data.
- `lib/holoSoft.ts` (+ test), `scripts/render-holo-soft.ts`, `public/home/holo-soft.webp`: the baked soft foil.
- `lib/faqs.ts`: the five questions (moved out of `Faq.tsx`).
- `lib/siteLinks.test.ts`.
- `components/home/`: `Hero.tsx`, `Identity.tsx`, `Wordmark.tsx`, `HeroIndex.tsx`, `Stats.tsx`, `Matrix.tsx`, `HeroInteractions.tsx`, `GetInTouch.tsx`, `Hologram.tsx`, `Strip.tsx`, `DockAway.tsx`, `HomeSection.tsx`, `RowLink.tsx`, `WorkSection.tsx`, `WritingSection.tsx`, `CurrentlySection.tsx`, `ProjectsSection.tsx`, `QuestionsSection.tsx`, `SayHi.tsx`.
- `components/common/IstClock.tsx`, `components/common/CopyEmailButton.tsx`, `components/layout/SectionGlyph.tsx`.
- `scripts/home-first-load.sh`, `scripts/overflow-audit.js`.

Modify: `app/globals.css`, `tailwind.config.ts`, `lib/motionVariants.ts`, `lib/stats.ts` (+ test), `lib/siteLinks.ts`, `lib/starter-pack/holo.ts`, `lib/starter-pack/layout.ts` (+ test), `lib/starter-pack/config.test.ts`, `components/starter-pack/StarterPack.tsx`, `components/starter-pack/StarterPack.module.css`, `components/layout/SectionLabel.tsx`, `components/common/MarginNote.tsx`, `components/ui/button.tsx`, `components/Footer.tsx`, `app/page.tsx`, `app/markdown/route.ts`, `scripts/verify-simplification.sh`, `package.json`, `CLAUDE.md`, `data/agent-memory.md`, `docs/design-system.md`.

Delete (each in the task that orphans it): `components/About.tsx`, `components/common/StatsTicker.tsx`, `components/LocalTime.tsx`, `components/LaunchNudge.tsx`, `components/CardNudge.tsx`, `components/Closing.tsx`, `components/ExperienceWork.tsx`, `components/Writing.tsx`, `components/Currently.tsx`, `components/Projects.tsx`, `components/Faq.tsx`, plus CSS blocks only they used.

---

## Chunk A: Foundations

### Task 1: Tokens and the first-load baseline

**Files:**
- Modify: `app/globals.css` (`:root` and the dark block, the motion mirrors), `tailwind.config.ts`, `lib/motionVariants.ts`
- Create: `lib/homepage/tokens.test.ts`, `scripts/home-first-load.sh`

**Interfaces:**
- Produces, CSS custom properties on `:root` (light) and in the dark block (`.dark, body:has([data-bare])`), all full colours (hex or `hsl(...)`, not triplets):
  `--signal`, `--line`, `--line-soft`, `--cell-hover`, `--dot-off`, `--dot-year`, `--dot-year-strong`, `--dot-span`, `--strip-bg`, `--strip-fg`, `--strip-dim`, `--tip-bg`, `--tip-fg`, `--tip-dim`.
- Produces, scale properties on `:root` (phone values, then the desktop values inside `@media (min-width: 1024px)`): `--fs-meta`, `--fs-ui`, `--fs-body`, `--fs-row`, `--fs-title`, `--fs-numeral`, `--s-1` to `--s-6`, `--m` (phone margin, 20·k), `--h-xl`.
- Produces, Tailwind: `fontSize` keys `meta`, `ui`, `body`, `row`, `title`, `numeral` reading those properties; `fontFamily.dot` = `var(--font-label)` with `fontVariationSettings: '"wght" 900'` (no ROND); `letterSpacing.wordmark: '-0.045em'`; `colors.signal`, `colors.line` reading the properties.
- Produces, motion: `duration.swap = 0.16` ↔ `--duration-swap: 160ms`; `duration.strip = 60` ↔ `--duration-strip: 60s`; `duration.holoDrift = 14` ↔ `--duration-holo-drift: 14s`; `duration.dotBoot = 0.24` ↔ `--duration-dot-boot: 240ms`; constants `DOT_BOOT_STEP_MS = 11` (mirrored as `--dot-boot-step: 11ms`) and `COPY_HOLD_MS = 1600`.

Values (light from the mockup, dark as starting points to check):

| Token | Light | Dark |
|---|---|---|
| `--signal` | `#087068` | `#22c7ad` |
| `--line` | `hsl(35 10% 87%)` | `hsl(30 6% 18%)` |
| `--line-soft` | `hsl(35 10% 92%)` | `hsl(30 6% 13%)` |
| `--cell-hover` | `hsl(35 9% 11% / 0.03)` | `hsl(35 6% 94% / 0.03)` |
| `--dot-off` | `hsl(35 10% 89%)` | `hsl(30 6% 13%)` |
| `--dot-year` | `hsl(35 12% 82%)` | `hsl(30 6% 22%)` |
| `--dot-year-strong` | `hsl(35 12% 72%)` | `hsl(30 6% 32%)` |
| `--dot-span` | `#a8a29e` | `#78716c` |
| `--strip-bg` / `--strip-fg` / `--strip-dim` | `hsl(35 9% 11%)` / `hsl(40 10% 86%)` / `hsl(40 8% 46%)` | `hsl(30 7% 12%)` / `hsl(35 6% 88%)` / `hsl(30 5% 50%)` |
| `--tip-bg` / `--tip-fg` / `--tip-dim` | `hsl(35 9% 11%)` / `hsl(40 33% 98.5%)` / `hsl(40 8% 64%)` | `hsl(35 6% 94%)` / `hsl(30 7% 8%)` / `hsl(30 5% 36%)` |

Scale (phone value is `clamp(floor, size/390 × 100vw, size × 1.1)`; desktop fixed):

| Property | Phone | ≥1024px |
|---|---|---|
| `--fs-meta` | `clamp(9.5px, 2.821vw, 12.1px)` | `12px` |
| `--fs-ui` | `clamp(11.5px, 3.333vw, 14.3px)` | `14px` |
| `--fs-body` | `clamp(13px, 3.846vw, 16.5px)` | `16px` |
| `--fs-row` | `clamp(15px, 4.359vw, 18.7px)` | `18px` |
| `--fs-title` | `clamp(30px, 9.744vw, 41.8px)` | `clamp(2.5rem, 1rem + 3.1vw, 4rem)` |
| `--fs-numeral` | `clamp(32.8px, 10.256vw, 44px)` | `52px` |
| `--s-1`..`--s-6` | `clamp(8k)` for 8, 16, 24, 32, 48, 64 (e.g. `--s-1: clamp(6.56px, 2.051vw, 8.8px)`) | `8px` … `64px` |
| `--m` | `clamp(16.4px, 5.128vw, 22px)` | unused |
| `--h-xl` | `clamp(44px, 12.308vw, 52.8px)` | `48px` |

Line heights: meta 1.4, ui 1.4, body 1.5, row 1.3, title 1, numeral 1.

- [ ] **Step 1: Record the first-load baseline before any change.** Write `scripts/home-first-load.sh`: after a build, read `.next/server/app/index.html`, collect the unique `/_next/static/chunks/*.js` paths in its script tags, gzip each (`gzip -c | wc -c`) and print the total in bytes. Run `npm run build && bash scripts/home-first-load.sh`. Write the number into `docs/HANDOFF.md` under "Phase 2 baseline".

- [ ] **Step 2: Write the failing test** `lib/homepage/tokens.test.ts`. It parses `app/globals.css` as text (precedent: `lib/starter-pack/config.test.ts`) and imports `tailwind.config.ts` and `lib/motionVariants.ts`. Include a small `contrast(a, b)` helper in the test (parses `#rrggbb`, `hsl(h s% l%)` and the repo's bare triplets such as `40 33% 98.5%`; WCAG relative luminance).

```ts
it("pins spearmint in both themes", () => {
  expect(rootVar("--signal")).toBe("#087068");
  expect(darkVar("--signal")).toBe("#22c7ad");
});
it.each(["light", "dark"])("%s text tokens clear 4.5:1 on the background", (theme) => {
  for (const fg of ["--signal", "--subtle", "--muted-foreground"]) expect(contrast(v(theme, fg), v(theme, "--background"))).toBeGreaterThanOrEqual(4.5);
  expect(contrast(v(theme, "--strip-fg"), v(theme, "--strip-bg"))).toBeGreaterThanOrEqual(4.5);
  expect(contrast(v(theme, "--tip-fg"), v(theme, "--tip-bg"))).toBeGreaterThanOrEqual(4.5);
  expect(contrast(v(theme, "--tip-dim"), v(theme, "--tip-bg"))).toBeGreaterThanOrEqual(4.5);
});
it("mirrors the new motion tokens in CSS", () => {
  expect(duration.swap).toBe(0.16);  expect(rootVar("--duration-swap")).toBe("160ms");
  expect(duration.strip).toBe(60);   expect(rootVar("--duration-strip")).toBe("60s");
  expect(duration.holoDrift).toBe(14); expect(rootVar("--duration-holo-drift")).toBe("14s");
  expect(duration.dotBoot).toBe(0.24); expect(rootVar("--duration-dot-boot")).toBe("240ms");
  expect(DOT_BOOT_STEP_MS).toBe(11); expect(rootVar("--dot-boot-step")).toBe("11ms");
  expect(COPY_HOLD_MS).toBe(1600);
  expect(duration.ticker).toBe(40);
});
it("adds the three-face type keys and the wordmark tracking", () => {
  expect(Object.keys(config.theme.extend.fontSize)).toEqual(expect.arrayContaining(["meta", "ui", "body", "row", "title", "numeral"]));
  expect(config.theme.extend.letterSpacing.wordmark).toBe("-0.045em");
  expect(rootVar("--fs-meta", { media: "(min-width: 1024px)" })).toBe("12px");
});
```

- [ ] **Step 3: Run it to see it fail.** Run: `npx vitest run lib/homepage/tokens.test.ts`. Expected: FAIL (`--signal` missing).

- [ ] **Step 4: Add the tokens** from the tables above to `app/globals.css`, `tailwind.config.ts` and `lib/motionVariants.ts`. If a dark value fails its contrast test, adjust lightness only until it passes. Leave `tailwind.config.ts`'s amber pin alone (other routes still use it until the site-wide pass).

- [ ] **Step 5: Run the test and the gates.** Run: `npx vitest run lib/homepage/tokens.test.ts && npm test && npx tsc --noEmit && npm run lint && bash scripts/verify-simplification.sh`. Expected: PASS, "All checks pass."

- [ ] **Step 6: Check the timeline colours for colour-blind separation.** Load the `dataviz` skill and run its palette validator on the lit dots (`--foreground` as work ink, `--signal`, `--dot-span`) against `--background`, light and dark. The spec's figures are light ΔE 30.6, dark 14.6 for ink against spearmint. Record the results in `docs/HANDOFF.md`; if the dark pair fails, change `--dot-span` or `--signal`'s dark value only after asking Shashwat.

- [ ] **Step 7: Commit.**

```bash
git add app/globals.css tailwind.config.ts lib/motionVariants.ts lib/homepage/tokens.test.ts scripts/home-first-load.sh docs/HANDOFF.md
git commit -m "Add the homepage grid tokens: spearmint, three faces, spacing, motion"
```

### Task 2: Months and year glyphs

**Files:**
- Create: `lib/homepage/months.ts`, `lib/homepage/months.test.ts`, `lib/homepage/glyphs.ts`, `lib/homepage/glyphs.test.ts`

**Interfaces:**
- Produces (`months.ts`):
  - `type Month = { year: number; month: number }` (month 1 to 12)
  - `MONTHS_SHORT: readonly string[]` ("Jan" … "Dec")
  - `parseShipDate(s: string | undefined): Month | null` (a project's `date`, "Mon YYYY")
  - `parsePeriodMonth(s: string): Month` (a `TPeriod` bound, "MM.YYYY"; throws on anything else)
  - `monthIndex(m: Month, startYear: number): number`
  - `formatMonth(m: Month): string`
  - `compareMonths(a: Month, b: Month): number`
  - `monthOf(date: Date, timeZone: string): Month` (calendar month in that zone)
- Produces (`glyphs.ts`):
  - `DIGITS: Record<"0"|"1"|…|"9", readonly string[]>` (7 rows of 5 chars, "1" lit)
  - `yearGlyphCells(startYear: number, endYear: number): { col: number; row: number }[]`

- [ ] **Step 1: Write the failing tests.**

```ts
// months.test.ts
expect(parseShipDate("Jun 2022")).toEqual({ year: 2022, month: 6 });
expect(parseShipDate("2026")).toBeNull();          // Mehfil: year only, not dotted
expect(parseShipDate(undefined)).toBeNull();
expect(parseShipDate("Sept 2022")).toBeNull();
expect(parsePeriodMonth("01.2026")).toEqual({ year: 2026, month: 1 });
expect(() => parsePeriodMonth("13.2026")).toThrow();
expect(monthIndex({ year: 2022, month: 6 }, 2022)).toBe(5);
expect(monthIndex({ year: 2026, month: 12 }, 2022)).toBe(59);
expect(formatMonth({ year: 2022, month: 6 })).toBe("Jun 2022");
expect(monthOf(new Date("2026-12-10T05:12:00Z"), "Asia/Kolkata")).toEqual({ year: 2026, month: 12 });
expect(monthOf(new Date("2026-12-31T20:00:00Z"), "Asia/Kolkata")).toEqual({ year: 2027, month: 1 }); // still Dec in UTC
```

```ts
// glyphs.test.ts
const MOCKUP = { 2: ['01110','10001','00001','00010','00100','01000','11111'], 3: ['11111','00010','00100','00010','00001','10001','01110'],
  4: ['00010','00110','01010','10010','11111','00010','00010'], 5: ['11111','10000','11110','00001','00001','10001','01110'], 6: ['00110','01000','10000','11110','10001','10001','01110'] };
it("has ten 5x7 digits, 2 to 6 exactly as the mockup draws them", () => {
  expect(Object.keys(DIGITS).sort()).toEqual(["0","1","2","3","4","5","6","7","8","9"]);
  for (const rows of Object.values(DIGITS)) { expect(rows).toHaveLength(7); rows.forEach((r) => expect(r).toMatch(/^[01]{5}$/)); }
  for (const [d, rows] of Object.entries(MOCKUP)) expect(DIGITS[d as keyof typeof DIGITS]).toEqual(rows);
  expect(new Set(Object.values(DIGITS).map((r) => r.join())).size).toBe(10);
});
it("spells each year's last two digits in its twelve columns", () => {
  const cells = yearGlyphCells(2022, 2026);
  expect(cells.every((c) => c.row >= 0 && c.row <= 6 && c.col < 60)).toBe(true);
  expect(cells.some((c) => c.col % 12 === 5 || c.col % 12 === 11)).toBe(false); // the gaps
  const four = cells.filter((c) => c.col >= 30 && c.col <= 34);                   // 2024, second digit
  expect(four).toEqual(litCells(DIGITS["4"], 30));
});
it("grows into a new year without code changes", () => {
  const seven = yearGlyphCells(2022, 2027).filter((c) => c.col >= 66 && c.col <= 70);
  expect(seven).toEqual(litCells(DIGITS["7"], 66));
});
```

(`litCells(rows, col0)` is a test helper listing `{col: col0 + k, row: r}` for each "1".)

- [ ] **Step 2: Run them to see them fail.** Run: `npx vitest run lib/homepage/months.test.ts lib/homepage/glyphs.test.ts`. Expected: FAIL (modules missing).

- [ ] **Step 3: Implement both modules.** `monthOf` uses `Intl.DateTimeFormat("en-GB", { timeZone, year: "numeric", month: "numeric" }).formatToParts`. Draw 0, 1, 7, 8, 9 in the same 5x7 style as 2 to 6 (stroke one dot wide, rounded corners like "0" in a classic 5x7 LED font). Glyph placement: year `y` at columns `(y - startYear) * 12`, digit one at offsets 0 to 4, digit two at 6 to 10.

- [ ] **Step 4: Run the tests.** Expected: PASS.

- [ ] **Step 5: Commit.** `git add lib/homepage/months* lib/homepage/glyphs*` then `git commit -m "Add month parsing and 5x7 year glyphs for the timeline"`.

### Task 3: The timeline and the stat evidence

**Files:**
- Create: `lib/homepage/timeline.ts`, `lib/homepage/timeline.test.ts`, `lib/homepage/evidence.ts`, `lib/homepage/evidence.test.ts`
- Modify: `lib/stats.ts`, `lib/stats.test.ts`, `components/common/StatsTicker.tsx` (rename import only)

**Interfaces:**
- Consumes: Task 2's `months.ts` and `glyphs.ts`; `TOrganization` (`lib/workData.ts`), `TSideProject` (`lib/projectsData.ts`).
- Produces (`timeline.ts`):

```ts
export const ROWS = 8, SIDE_ROWS = [4, 3] as const, WORK_ROW = 5, SPAN_ROW = 7;
export type Spot = "reach" | "ship" | "years";
export type DotKind = "work" | "side" | "span" | "now";
export type TimelineDot = { col: number; row: number; kind: DotKind; spot: Spot[]; title: string; detail: string };
export type Ship = { month: Month; title: string; where: string };   // for the hidden list
export type Timeline = {
  startYear: number; endYear: number; months: number; nowCol: number;
  dots: TimelineDot[]; glyphs: { col: number; row: number }[];
  ships: Ship[];                                   // dated ships, oldest first
  datedWorkShips: number;
  undatedShips: { org: string; count: number; year: number }[];
};
export function buildTimeline(input: { organizations: TOrganization[]; sideProjects: TSideProject[]; now: Date; timeZone: string; reachSlug: string }): Timeline;
```

- Produces (`lib/stats.ts`): `Stat` gains `evidence?: { kind: "project"; org: string; slug: string } | { kind: "ships" } | { kind: "span" }`; `tickerStats` is renamed **`heroStats`** (same three, same order), its `context` field is dropped and each carries `evidence` (1M+ → project `dehidden` / `coinbase-polygon-nft`; 12+ → ships; 5+ yrs → span). `stats` (the OG card's) is unchanged.
- Produces (`evidence.ts`): `statEvidence(stat: Stat, t: Timeline, organizations: TOrganization[]): string`.

Rules `buildTimeline` follows (each is a test below):
- Range: `startYear` = the earliest year among org period starts and dated ships; `endYear` = the later of the "now" year and the latest data year; `months = (endYear - startYear + 1) * 12`; `nowCol` = the month of `now` in `timeZone`.
- Work ship: every `org.projects[]` item whose `date` parses, on `WORK_ROW`, `title` = project title, `detail` = `"Mon YYYY · <org name>"`, `spot` = `["ship"]`, plus `"reach"` when its slug is `reachSlug`.
- Side ship: every side project whose `date` parses, on `SIDE_ROWS[0]`; a second in the same month on `SIDE_ROWS[1]`; any further one merges into the row-3 dot's title as "A and B". Work collisions merge the same way. `detail` = `"Mon YYYY · Side project"`, `spot` = `[]`.
- Ships after `now` are dropped (not yet a fact).
- Span ("where I was"): one dot per month from each org's start to its end (or `now` when it has none) on `SPAN_ROW`; months shared by two orgs get one dot titled "A and B" in data order; `spot` = `["years"]`, plus `"ship"` for an org whose `projects` is empty and `products` is not (ShopOS: its undated ships). `detail` = `"Mon YYYY"`.
- Now: one dot at `nowCol` on `SPAN_ROW`, `kind: "now"`, `spot: ["years"]`, title "Now", detail `"Mon YYYY"` (plus `" · <org>"` when a span dot was there; it replaces it).
- `undatedShips`: per org with empty `projects` and non-empty `products`: `{ org: name, count: products.length, year: start year }`.
- Glyphs: `yearGlyphCells(startYear, endYear)`.

- [ ] **Step 1: Write the failing tests** (`timeline.test.ts`, real data, `now = new Date("2026-12-10T05:12:00Z")`, `timeZone = "Asia/Kolkata"`, `reachSlug = "coinbase-polygon-nft"`):

```ts
expect([t.startYear, t.endYear, t.months, t.nowCol]).toEqual([2022, 2026, 60, 59]);
const work = t.dots.filter((d) => d.kind === "work");
expect(work).toHaveLength(9);
expect(work.every((d) => d.row === WORK_ROW)).toBe(true);
expect(work.find((d) => d.col === 5)).toMatchObject({ title: "Coinbase × Polygon NFT", detail: "Jun 2022 · Dehidden", spot: ["ship", "reach"] });
expect(work.find((d) => d.col === 48)).toMatchObject({ detail: "Jan 2026 · Dehidden" }); // PlayAI Hub: data wins
const oct = t.dots.filter((d) => d.kind === "side" && d.col === 57);
expect(oct.map((d) => d.row).sort()).toEqual([3, 4]);                       // Swoopy and Santul
expect(t.dots.some((d) => d.title === "Mehfil")).toBe(false);
const span = t.dots.filter((d) => d.kind === "span");
expect(span.find((d) => d.col === 0)?.title).toBe("Dehidden and Cope.Studio");
expect(span.find((d) => d.col === 47)?.title).toBe("Dehidden");
expect(span.find((d) => d.col === 50)?.spot).toEqual(["years", "ship"]);  // ShopOS
expect(span.some((d) => d.col === 58)).toBe(false);                         // after Oct 2026
expect(t.dots.find((d) => d.kind === "now")).toMatchObject({ col: 59, row: SPAN_ROW });
expect(t.datedWorkShips).toBe(9);
expect(t.undatedShips).toEqual([{ org: "ShopOS", count: 3, year: 2026 }]);
expect(t.ships[0].title).toBe("Coinbase × Polygon NFT");
```

Synthetic cases (build small `TOrganization` / `TSideProject` fixtures in the test):
- "a current org (no end) spans to now and the now dot replaces its last month": span covers up to `nowCol - 1`, the now dot's detail ends with `" · <org name>"`.
- "drops a ship dated after now".
- "merges a third ship in one month into the second row's dot": three side projects dated "Mar 2024" give dots on rows 4 and 3, row 3 titled "B and C".
- "grows to 72 months on 1 Jan 2027 in IST": `now = new Date("2026-12-31T20:00:00Z")` gives `months` 72 and `nowCol` 60.

`evidence.test.ts`:

```ts
expect(heroStats.map((s) => s.n)).toEqual(["1M+", "12+", "5+ yrs"]);
expect(statEvidence(heroStats[0], t, organizations)).toBe("Coinbase × Polygon NFT, Jun 2022");
expect(statEvidence(heroStats[1], t, organizations)).toBe("9 dated here, 3 at ShopOS in 2026");
expect(statEvidence(heroStats[2], t, organizations)).toBe("Jan 2022 to now");
expect(t.datedWorkShips + t.undatedShips.reduce((s, u) => s + u.count, 0)).toBeGreaterThanOrEqual(parseInt(heroStats[1].n)); // 12+ is backed by data
expect(() => statEvidence({ ...heroStats[0], evidence: { kind: "project", org: "dehidden", slug: "nope" } }, t, organizations)).toThrow();
```

In `lib/stats.test.ts`, rename every `tickerStats` to `heroStats`, and replace the `context` assertion with "each hero stat carries evidence".

- [ ] **Step 2: Run them to see them fail.** Run: `npx vitest run lib/homepage lib/stats.test.ts`. Expected: FAIL.

- [ ] **Step 3: Implement `buildTimeline`, `statEvidence` and the `lib/stats.ts` change**; update `StatsTicker.tsx`'s import to `heroStats` (it is deleted in Task 7). The 12+ line is `"${datedWorkShips} dated here, ${count} at ${org} in ${year}"` over `undatedShips` (join several with ", "); the span line is `"${formatMonth(earliest start)} to now"`.

- [ ] **Step 4: Run the tests and the gates.** Expected: PASS.

- [ ] **Step 5: Commit.** `git commit -m "Derive the timeline's dots and the stat evidence from the data"`.

### Task 4: Grid maths, copy, clock and social handles

**Files:**
- Create: `lib/homepage/grid.ts` (+ test), `lib/homepage/content.ts` (+ test), `lib/clock.ts` (+ test), `lib/siteLinks.test.ts`
- Modify: `lib/siteLinks.ts`

**Interfaces:**
- Consumes: `Spot` from Task 3 (`lib/homepage/timeline.ts`).
- Produces (`grid.ts`):

```ts
export const HERO = { cols: [0.303, 0.48, 0.582, 0.745], base: 0.455, strip: 0.11, pad: 0.0125, minHeight: 640, dockRevealAt: 0.85 } as const;
export type Ink = { left: number; right: number };              // canvas actualBoundingBoxLeft/Right at `ref` px
export function fitInk(ink: Ink, ref: number, from: number, to: number): { size: number; x: number };
export function fitTag(wordSize: number, tagWidthAt100: number, from: number, to: number): { size: number; weight: 300 | 400 };
export type Rect = { x0: number; x1: number; y0: number; y1: number };
export function cellAt(x: number, y: number, cols: number[], rows: number[]): Rect | null;   // cols: 6 edges, rows: 5 edges
export function focusAt(x: number, y: number, g: { cols: number[]; rows: number[]; matrixTop: number }): Spot | null;
```

- Produces (`content.ts`): `ROLE`, `LEDE`, `STRIP_PHRASES` (the three phrases; the address comes from `contactEmail`), `heroIndex(counts: { orgs: number; projects: number; posts: number }): { label: string; href: string; count: string }[]`, `copyAnnouncement(ok: boolean, email: string): string`.
- Produces (`clock.ts`): `formatClock(date: Date, timeZone: string, tzLabel: string): string`.
- Produces (`siteLinks.ts`): `SocialLink` gains `label` ("GitHub", "LinkedIn", "X"; `name` stays "Twitter" because `SOCIAL_ICONS` is keyed by it) and `handle` ("shashwa7-dev", "in/shashwa7", "@offcod8"). `footerSite: NavLink[]` (Work `/#experience`, Projects `/#projects`, Writing `/blogs`, Shelf `/shelf`, CV `/cv`, Coffee `/coffee`), `footerExtras: NavLink[]` (Souvenir card `/card`, Play Vice Hunt `/vice-hunt`, For agents `/.well-known/llms.txt`), `LICENSE_URL` (`https://github.com/shashwa7-dev/portfolio/blob/master/LICENSE`). Remove `footerLinks` (update the comment that names it in `app/offcod8/page.tsx`). Check `NavLink` for a field that can carry the mono value "llms.txt"; add `value?: string` if there is none.

- [ ] **Step 1: Write the failing tests.**

```ts
// grid.test.ts
const W = 1440, cols = [0, ...HERO.cols.map((f) => Math.round(f * W)), W];   // [0,436,691,838,1073,1440]
const rows = [0, 410, 560, 801, 900];
it("fits the ink, not the box, between two lines", () => {
  const ink = { left: -4, right: 796 }, { size, x } = fitInk(ink, 200, 454, 673);
  expect(x - (ink.left * size) / 200).toBeCloseTo(454);
  expect(x + (ink.right * size) / 200).toBeCloseTo(673);
});
it("caps the tag at a third of the wordmark and lightens it only from 28px", () => {
  expect(fitTag(60, 400, 0, 100)).toEqual({ size: 20, weight: 400 });
  expect(fitTag(100, 300, 0, 300)).toEqual({ size: 34, weight: 300 });
  expect(fitTag(100, 300, 0, 60).size).toBe(20);                  // the cell wins when narrow
});
it("snaps the highlight to the cell under the pointer, the lede cell as one", () => {
  expect(cellAt(100, 100, cols, rows)).toEqual({ x0: 0, x1: 436, y0: 0, y1: 410 });
  expect(cellAt(500, 450, cols, rows)).toEqual({ x0: 436, x1: 838, y0: 410, y1: 560 });
  expect(cellAt(750, 450, cols, rows)).toEqual({ x0: 436, x1: 838, y0: 410, y1: 560 });
  expect(cellAt(900, 450, cols, rows)).toEqual({ x0: 838, x1: 1073, y0: 410, y1: 560 });
  expect(cellAt(500, 850, cols, rows)).toBeNull();                 // the strip
});
it("picks the stat under the pointer above the matrix", () => {
  const g = { cols, rows, matrixTop: 700 };
  expect(focusAt(500, 600, g)).toBe("reach");
  expect(focusAt(800, 600, g)).toBe("ship");
  expect(focusAt(1200, 600, g)).toBe("years");
  expect(focusAt(300, 600, g)).toBeNull();
  expect(focusAt(500, 500, g)).toBeNull();
  expect(focusAt(500, 750, g)).toBeNull();
});
it("keeps the CSS grid on the same fractions", () => {
  expect(globalsCss).toContain("30.3% 17.7% 10.2% 16.3% 25.5%");
});
```

The last test fails until Task 6 writes the grid CSS: mark it `it.todo` here and turn it on in Task 6.

```ts
// content.test.ts
expect(LEDE).toBe("I build interfaces that scale to millions and still feel hand-made.");
expect(ROLE).toBe("Design engineer, Bengaluru");
expect(STRIP_PHRASES).toEqual(["Open to work", "Design engineering for AI and Web3 teams", "Bengaluru, working worldwide"]);
expect(heroIndex({ orgs: 3, projects: 6, posts: 3 })).toEqual([
  { label: "Work", href: "/#experience", count: "03" }, { label: "Projects", href: "/#projects", count: "06" },
  { label: "Writing", href: "/blogs", count: "03" }, { label: "Coffee", href: "/coffee", count: "↗" }]);
expect(copyAnnouncement(true, "a@b.c")).toBe("Email address copied");
expect(copyAnnouncement(false, "a@b.c")).toBe("Couldn't copy. The address is a@b.c");
for (const s of [LEDE, ROLE, ...STRIP_PHRASES]) expect(s).not.toMatch(/—/);
// clock.test.ts
expect(formatClock(new Date("2026-12-10T05:12:00Z"), "Asia/Kolkata", "IST")).toBe("10:42 IST");
expect(formatClock(new Date("2026-12-10T18:30:00Z"), "Asia/Kolkata", "IST")).toBe("00:00 IST");
// siteLinks.test.ts: each handle is what its href says
expect(socialLinks.map((s) => s.label)).toEqual(["GitHub", "LinkedIn", "X"]);
for (const s of socialLinks) expect(s.href).toContain(s.handle.replace(/^@/, ""));
```

- [ ] **Step 2: Run them to see them fail.** Expected: FAIL.
- [ ] **Step 3: Implement.** `fitInk` mirrors the mockup (facts §1.1): `size = ref * (to - from) / (ink.left + ink.right)`, `x = from + ink.left * size / ref`. `fitTag`: `size = min(round(0.34 * wordSize), floor(100 * (to - from) / tagWidthAt100))`, `weight = size >= 28 ? 300 : 400`. `cellAt` and `focusAt` follow facts §1.1 ("Cell highlight", "Stat focus"). `formatClock` uses `en-GB` with `hourCycle: "h23"` (plain `hour12: false` prints "24:00" in some ICU builds).
- [ ] **Step 4: Run the tests and the gates.** Expected: PASS.
- [ ] **Step 5: Commit.** `git commit -m "Add the grid maths, homepage copy, IST clock and social handles"`.

### Task 5: The shared hologram and the baked soft foil

**Files:**
- Create: `lib/holo.ts`, `lib/holo.test.ts`, `lib/holoSoft.ts`, `lib/holoSoft.test.ts`, `scripts/render-holo-soft.ts`, `public/home/holo-soft.webp`
- Modify: `lib/starter-pack/holo.ts`, `components/starter-pack/StarterPack.module.css`, `lib/starter-pack/config.test.ts`, `app/globals.css`, `package.json`

**Interfaces:**
- Produces (`lib/holo.ts`): `pointerTilt`, `easeToward` (moved here from `lib/starter-pack/holo.ts`, re-exported there so its callers and `holo.test.ts` stay unchanged); `tiltAngle(swing: number, tiltX: number, tiltY: number): number` (`swing * 2.2 + tiltX * 1.6 + tiltY * 0.6`); `foilOffset(a: number, tiltY: number, p: { reach: number; glintGain: number; glintReach: number }): { x: number; y: number; glint: number }` (`x = clamp(a·reach·0.8)`, `y = clamp(a·reach·0.4 + tiltY·reach·0.8/3)`, `glint = clamp(a·glintGain, glintReach)`); `HOLO_FOIL` (the foil recipe as data: the two radial blobs and the conic stops of facts §1.5).
- Produces (CSS): `--holo-foil` on `:root` (the three-layer background built from `HOLO_FOIL`), grain classes `.holo-grain` (overlay, 0.5, 220px tile, baseFrequency 0.7, 3 octaves) and `.holo-grain-fine` (multiply, 0.22, 140px tile, baseFrequency 1.4, 2 octaves) as inline SVG `feTurbulence` data URIs.
- Produces (`lib/holoSoft.ts`): `HOLO_SOFT = { size: 512, sigma: 11, saturation: 1.2 }`; `renderHoloSoft(): Promise<Buffer>` (draws `HOLO_FOIL` with `@napi-rs/canvas`'s `createConicGradient` and radial gradients at 512x512, then `sharp(...).blur(11).modulate({ saturation: 1.2 }).webp({ quality: 70 })`). The sigma stands in for the mockup's `blur(26px)` on a ~1230px foil layer (26 × 512 / 1230 ≈ 11). Script `npm run holo:soft` writes `public/home/holo-soft.webp`.
- `foilShift` in `lib/starter-pack/holo.ts` becomes `foilOffset(tiltAngle(swing, tx, ty), ty, { reach: FOIL_REACH, glintGain: 80, glintReach: GLINT_REACH })`, with unchanged output.

- [ ] **Step 1: Write the failing tests.**

```ts
// lib/holo.test.ts
it("reproduces the badge's shift", () => {
  for (const [s, x, y] of [[0, 0.3, -0.2], [0.4, -0.5, 0.5], [1, 1, 1]])
    expect(foilOffset(tiltAngle(s, x, y), y, { reach: 300, glintGain: 80, glintReach: 60 })).toEqual(foilShift(s, x, y));
});
it("gives the page hologram the mockup's ratios", () => {
  const w = 400, o = foilOffset(0.1, 0.2, { reach: w, glintGain: 0.9 * w, glintReach: w });
  expect(o.x).toBeCloseTo(0.1 * w * 0.8);
  expect(o.y).toBeCloseTo(0.1 * w * 0.4 + 0.2 * w * 0.8 / 3);
  expect(o.glint).toBeCloseTo(0.1 * 0.9 * w);
});
it("keeps the CSS foil and the baked foil on one recipe", () => {
  for (const stop of HOLO_FOIL.conic.stops) expect(rootVar("--holo-foil")).toContain(stop.color);
  expect(badgeCss).toMatch(/background:\s*var\(--holo-foil\)/);
  expect(badgeCss).not.toMatch(/conic-gradient/);
});
// lib/holoSoft.test.ts (pattern of lib/starter-pack/frost.test.ts)
it("matches a fresh render (run npm run holo:soft after changing HOLO_FOIL)", async () => {
  expect(meanAbsDiff(await renderHoloSoft(), readFileSync("public/home/holo-soft.webp"))).toBeLessThan(15);
});
```

Before relying on it, confirm `createConicGradient` exists on `@napi-rs/canvas`'s 2D context (its `index.d.ts` declares it).

- [ ] **Step 2: Run them to see them fail.** Run: `npx vitest run lib/holo.test.ts lib/holoSoft.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement** the modules, the CSS property, the badge CSS switch to `var(--holo-foil)`, and the `holo:soft` script; add `holo-` to the allowed-vars regex in `lib/starter-pack/config.test.ts`. Run `npm run holo:soft` and commit the webp (check it is under 40 KB).
- [ ] **Step 4: Run all tests and the gates.** Expected: PASS, including the untouched `lib/starter-pack/holo.test.ts`.
- [ ] **Step 5: Commit.** `git commit -m "Share the hologram maths and recipe; bake the soft foil"`.

**Checkpoint A** (end of session 1): gates, review of Tasks 1 to 5 against this plan, `docs/HANDOFF.md`, commit. Next: Task 6.

---

## Chunk B: Desktop first screen

### Task 6: The first-screen grid, identity, wordmark, lede, index and strip

**Files:**
- Create: `components/home/Hero.tsx`, `components/home/Identity.tsx`, `components/home/Wordmark.tsx`, `components/home/HeroIndex.tsx`, `components/home/Strip.tsx`, `components/common/IstClock.tsx`
- Modify: `app/page.tsx`, `app/globals.css` (a "Homepage grid" block), `lib/homepage/grid.test.ts` (turn on the CSS test)
- Delete: `components/LaunchNudge.tsx` (and its CSS, if any)

**Interfaces:**
- Consumes: Task 1 tokens; Task 4 `HERO`, `fitInk`, `fitTag`, `ROLE`, `LEDE`, `STRIP_PHRASES`, `heroIndex`, `formatClock`; `tickerControl` (`lib/ticker.ts`); `contactEmail`, `location` (`lib/siteLinks.ts`).
- Produces: `<Hero />` (server) rendering `<section data-hero className="home-hero">`, a CSS grid at ≥1024px with `grid-template-columns: 30.3% 17.7% 10.2% 16.3% 25.5%` and rows `45.5% auto 1fr 11%`, height `100dvh`, min-height 640px. Named cells used by later tasks: `[data-cell="badge"]` (L3 to L4, row 1), `[data-cell="contact"]` (L4 to edge, row 1), `[data-cell="stats"]` (L1 to edge, row 3), `[data-cell="key"]` (0 to L1, row 3). `<IstClock />` (client, prints `formatClock(now, location.timeZone, location.tzLabel)`, renders an invisible "00:00 IST" placeholder until mounted so server and client markup match, updates every 15s).

Layout rules (spec "Desktop"):
- Lines are cell borders in `--line`, 1px: verticals L1, L3, L4 from the top to the strip; L2 only in rows 1 and 3; horizontals at `base` and `r4` across the full width. Nothing crosses the lede (it spans L1 to L3) or any other text.
- Row 2 (`auto`) is the lede and index row: its height is the taller of the two plus padding (2.5 pads above, 2 below), so `r4` follows the content without measuring.
- Every block is inset one `pad` (`1.25vw`) from its lines.
- Identity (top left): an 18px grayscale `next/image` of `/images/avatar.png` (`loading="eager"`) inline before the name, the name as the page's only `<h1>` (sans 16, weight 500), `ROLE` (`text-ui`, muted), then mono `text-meta`: `<IstClock />` · "● Open to work" in `text-signal`.
- Wordmark (L1 to L2, sitting on `base`) and "/ creatives" (L2 to L3, same baseline): `Wordmark.tsx` is a small client component rendering two `aria-hidden` SVGs anchored to the bottom of their cells. Its first render (server and client alike) uses constants `WORDMARK_INK` and `TAG_WIDTH_AT_100` (estimates, kept in `Wordmark.tsx`) through `fitInk` and `fitTag`, so there is no flash; after `document.fonts.ready` it measures the real ink with a canvas (`600 200px "DM Sans"`, `letterSpacing` -0.045em when supported) and re-renders only if the size differs by more than 0.5%. Under `npm run dev` it logs the measured constants once, so the estimates can be corrected. Baseline sits `0.02 × size` above the line; the full stop is `--signal`; "/ creatives" is DM Sans italic in muted ink at `fitTag`'s weight.
- Lede (L1 to L3, row 2): `LEDE`, `text-row` with line-height 1.5, `max-w-[34ch]`.
- Index (L4 to edge, row 2): `heroIndex` with counts from `organizations.length`, `sideProjects.length` and `getBlogPosts().length`; sans `text-body` labels, mono `text-meta` counts right-aligned, 28px rows, underline on hover (link underline style from CLAUDE.md).
- Strip (row 4): `Strip.tsx` (client): `--strip-bg`, `--strip-fg`; the sequence (three phrases in `text-ui`, the address in mono `text-meta`, muted asterisks) rendered twice, the copy `aria-hidden`; drifts with `ticker-drift` over `--duration-strip`; pauses on hover; a keyboard-reachable pause button driven by `tickerControl` (WCAG 2.2.2); under reduced motion `animation: none`, the copy and the button hidden.
- `app/page.tsx`: render `<Hero />` instead of `<About />`; drop `<LaunchNudge />`; leave the old sections and the `.starter-pack-hang` mount until Tasks 7 and 11. Do not delete `About.tsx` yet (the badge's placement test reads it until Task 7).

- [ ] **Step 1: Turn on the grid CSS test** (`it.todo` → `it`) in `lib/homepage/grid.test.ts`. Run it: FAIL.
- [ ] **Step 2: Build `Hero`, `Identity`, `Wordmark`, `HeroIndex`, `Strip`, `IstClock` and the "Homepage grid" CSS block** per the rules above. Only `Wordmark`, `Strip` and `IstClock` are client components.
- [ ] **Step 3: Run the gates.** `npm test && npx tsc --noEmit && npm run lint && bash scripts/verify-simplification.sh`. Expected: PASS. Then `npm run build` succeeds.
- [ ] **Step 4: Check the 1024px edge by arithmetic.** In the PR notes, write the tag's computed size at 1024 and 1440 from `fitTag` with `WORDMARK_INK`/`TAG_WIDTH_AT_100` and confirm it is under 28px (weight 400) at 1024 (Review Focus 4).
- [ ] **Step 5: CLAUDE.md.** Replace the "Hero intro line" bullet with a "Homepage first screen" bullet (the grid, its fractions in `lib/homepage/grid.ts`, the wordmark island, the strip and its pause, the h1 is the name). Replace the "Intro stats ticker" bullet: the ticker is gone, the strip carries its job, `duration.ticker` stays (phones use it), never name it `Marquee`.
- [ ] **Step 6: Commit.** `git commit -m "Build the homepage's first-screen grid: identity, wordmark, lede, index, strip"`.

### Task 7: The badge in its cell; delete the old hero

**Files:**
- Modify: `lib/starter-pack/layout.ts`, `lib/starter-pack/layout.test.ts`, `components/starter-pack/StarterPack.tsx`, `components/starter-pack/StarterPack.module.css` (`--amber` → `--signal: #087068`), `lib/starter-pack/config.test.ts`, `components/home/Hero.tsx`, `app/page.tsx`, `app/globals.css`, `scripts/verify-simplification.sh` (C27), `CLAUDE.md`
- Delete: `components/About.tsx`, `components/common/StatsTicker.tsx`, `components/LocalTime.tsx`, the `.starter-pack-hang` and `.ticker-*` rules unused by `Strip`, `.live-glyph` and `--duration-live-ring` if nothing else reads them (grep first; `--duration-live-pulse` stays for the "now" dot)

**Interfaces:**
- Produces: `type BadgeCell = { left: number; right: number; base: number }` (px, relative to the badge root, which is now the hero's box); `layout(variant: Variant, cell: BadgeCell | null, rope: number): { scale; w; h; anchorX; anchorY }` with card width `round(min(118, 0.6 × (right − left)))`, `scale = cardWidth / CARD.w`, centred on `(left + right) / 2`, the card's resting bottom at `base − 36`; with `null` it keeps today's fallback (base size, hanging from above). `HANG`, `HeroLine` and every `data-badge-line` reference are removed. `StarterPack.tsx` measures `[data-badge-cell]` (`LINE_SELECTOR` becomes `CELL_SELECTOR`) against its root on resize and through a `ResizeObserver`.
- The mount moves inside `Hero` as its last child (so the badge's controls come after the hero's own links in tab order, which closes the carried-over tab-order finding), in an absolute, `pointer-events: none` layer over the hero; `StarterPackMount` and `VARIANT_QUERY` (1280px) are unchanged.

- [ ] **Step 1: Rewrite the placement tests** in `lib/starter-pack/layout.test.ts` (keep the bubbles, arm and figure tests untouched). For 1440x900 the badge cell is `{ left: 838, right: 1073, base: 410 }`:

```ts
it("centres the card in the badge cell", () => { /* card centre x within 1px of 955.5 */ });
it("sizes the card to 60% of the cell, at most 118px", () => {
  /* 1440 cell: 118px; a 150px-wide cell: 90px */
});
it("rests the card's bottom 36px above the baseline", () => { /* rest pose bottom within 1px of 374 */ });
it("keeps the card's top below the screen's top edge at the smallest first screen", () => {
  /* 1280x640: base = round(640 * 0.455) = 291; card top >= 0 */
});
it("finds its cell: Hero marks it, StarterPack reads that mark", () => {
  /* components/home/Hero.tsx has exactly one data-badge-cell; StarterPack.tsx contains "[data-badge-cell]" */
});
it("hangs from above at the base size until the cell is measured", () => { /* layout(..., null, ROPE) */ });
```

Use the existing tests' helpers for the rest pose (`createLanyard`, `stepLanyard`, `cardPose`) as the current file does.

- [ ] **Step 2: Run them to see them fail.** Run: `npx vitest run lib/starter-pack`. Expected: FAIL on the new placement tests.
- [ ] **Step 3: Implement** the new `layout`, the measuring in `StarterPack.tsx`, the mount inside `Hero`, the badge's full stop in spearmint (update the allowed-vars regex in `config.test.ts` from `amber` to `signal`). Delete `About.tsx`, `StatsTicker.tsx`, `LocalTime.tsx` and their orphaned CSS; remove the old mount from `app/page.tsx`. In `scripts/verify-simplification.sh` remove `components/About.tsx` from `CTA_FILES` (a `grep -L` on a missing file errors; Task 10 adds `GetInTouch.tsx`).
- [ ] **Step 4: Run the gates and the bundle check.** `npm test && npx tsc --noEmit && npm run lint && bash scripts/verify-simplification.sh && npm run build && bash scripts/check-starter-pack-bundle.sh`. Expected: all pass.
- [ ] **Step 5: CLAUDE.md.** Rewrite the starter pack badge's placement sentences (hangs from the page's top edge in the L3 to L4 cell, centred, card width min(118px, 60% of the cell), resting 36px above the baseline, `data-badge-cell`; between 1024 and 1279 the cell is empty paper) and its full stop's colour.
- [ ] **Step 6: Commit.** `git commit -m "Hang the badge in its grid cell; delete the old hero"`.

### Task 8: The stats row and the dot-matrix timeline

**Files:**
- Create: `components/home/Stats.tsx`, `components/home/Matrix.tsx`
- Modify: `components/home/Hero.tsx`, `app/globals.css`

**Interfaces:**
- Consumes: Task 3 `buildTimeline`, `statEvidence`, `heroStats`, `ROWS`, `WORK_ROW`; Task 1 colour and motion tokens.
- Produces (all server-rendered, no client JS):
  - `<Stats />` in `[data-cell="stats"]`: three cells split on L2 and L4, each `data-stat="reach|ship|years"`: the numeral (`font-dot text-numeral`) at the cell's top-left, then a caption slot holding two stacked spans, `.stat-caption` (`text-meta` mono: "users reached", "products shipped", "building web apps") and `.stat-evidence` (`statEvidence(...)`, `text-signal`, hidden until spotlit).
  - `<Matrix timeline={t} />`: one `<svg aria-hidden viewBox="0 0 {12·months} {12·ROWS}">` at `width: 100%` from L1+pad to the right edge minus pad, its bottom row touching the strip. Every circle at `cx = 12c + 6`, `cy = 12r + 6`. Unlit dots for every cell (`--dot-off`, r = 1.32); year glyph dots (`.yr`, `--dot-year`, r = 2.06); lit dots (`.lit`, r = 2.64; span r = 2.11) carrying `data-kind`, `data-spot` (space-separated), `data-title`, `data-detail` and `style="--col: c"`. Fill: work `--foreground`, side and now `--signal`, span `--dot-span`.
  - A visually hidden list (`sr-only`): `<h2>Shipped, {formatMonth(start)} to now</h2>` and one `<li>` per `t.ships` ("Jun 2022: Coinbase × Polygon NFT (Dehidden)"), plus one per `undatedShips` ("2026 at ShopOS: Sloosh, Spacelab and the ShopOS app", names from `products`).
  - The key in `[data-cell="key"]`, on the bottom row's line: three `<span data-key="work|side|span">` items, mono `text-meta`, each led by a dot drawn like the matrix's.
  - The 1M+ leader: a dotted `--signal` vertical line from under the 1M+ caption to just above the evidence dot (`data-spot~="reach"`), positioned with CSS from the matrix's aspect (column `c` sits at `(c + 0.5) / months` of the matrix width; row `r` at `(r + 0.5) × 12` units of a `12·months`-unit width), hidden until `[data-focus="reach"]`.
- CSS (static, no JS): the boot, `.matrix .lit { animation: dot-boot var(--duration-dot-boot) var(--ease-out) both; animation-delay: calc(var(--col) * var(--dot-boot-step)); transform-box: fill-box; transform-origin: center }` (from opacity 0, scale 0.6), off under `[data-boot="off"]` and reduced motion; the now dot pulses with `live-pulse` over `--duration-live-pulse` (50% to 0.35 opacity), `animation: none` under reduced motion. Spotlight rules keyed on `[data-hero][data-focus=…]`: `reach|ship|years` dim every `.lit:not([data-spot~=…])` to opacity 0.14; `work|side|span` (the key) dim every `.lit:not([data-kind=…])`; `years` also sets `.yr` to `--dot-year-strong`; the focused stat swaps `.stat-caption` for `.stat-evidence` (opacity and a 2px blur over `--duration-swap`; opacity only under reduced motion).

Note for the PR: the matrix is a static, uniformly scaled SVG, so the row pitch equals the column pitch and the dot radius is 22% of the pitch at every width (about 3.5px at 1440, above the mockup's 2.7px cap). The cap would need JavaScript layout; say so to Shashwat and keep it static unless he asks.

- [ ] **Step 1: Build `Stats`, `Matrix`, the key, the hidden list, the leader and the CSS** per the interface.
- [ ] **Step 2: Run the gates and build.** Expected: pass. Check that `components/home/Stats.tsx` and `Matrix.tsx` have no `"use client"`.
- [ ] **Step 3: Commit.** `git commit -m "Add the stats row and the dot-matrix timeline"`.

### Task 9: Hero interactions: highlight, spotlight, tooltip, boot once

**Files:**
- Create: `components/home/HeroInteractions.tsx`
- Modify: `components/home/Hero.tsx`, `app/globals.css`

**Interfaces:**
- Consumes: Task 4 `cellAt`, `focusAt`; Task 8 markup (`[data-hero]`, `.matrix`, `.lit` data attributes, `[data-key]`).
- Produces: `<HeroInteractions>{children}</HeroInteractions>` (client) wrapping the hero's grid. It renders `data-boot="off"` during render when a module-level `booted` flag is already true (a client-side return to `/` does not replay the boot; the first load does), and sets the flag in an effect.
  - Cell highlight (hover devices and ≥1024px only, `matchMedia("(hover: hover) and (min-width: 1024px)")`): one absolutely placed `div` in `--cell-hover`, moved by `transform` and sized to `cellAt(...)` using the column and row edges read from `getComputedStyle(grid).gridTemplateColumns/Rows` (resolved px tracks); 150ms (`--duration-fast`) `--ease-out` on transform, width and height (opacity only under reduced motion); hidden in the strip and on `pointerleave`.
  - Focus: sets `data-focus` on `[data-hero]` from `focusAt(...)` (with `matrixTop` from the matrix's rect) or from the hovered `[data-key]`; deletes it on leave.
  - Tooltip: one fixed `div` (`--tip-bg`, `--tip-fg`; the title in sans `text-ui` weight 500, the detail in mono `text-meta` `--tip-dim`) shown on `pointerover` of a `.lit` dot, placed at the pointer + 14px and clamped to the viewport minus 8px; `role="tooltip"`, `aria-hidden` (the hidden list already carries the text).
  - Listeners: one `pointermove` and one `pointerleave` on the hero, passive, coalesced into one rAF; nothing runs while the pointer is outside.

- [ ] **Step 1: Build `HeroInteractions`** and wrap the grid in `Hero`.
- [ ] **Step 2: Run the gates and build.** Expected: pass.
- [ ] **Step 3: Commit.** `git commit -m "Add the hero's cell highlight, stat spotlight and dot tooltips"`.

### Task 10: Get in touch: hologram, mail button, copy button

**Files:**
- Create: `components/home/GetInTouch.tsx`, `components/home/Hologram.tsx`, `components/common/CopyEmailButton.tsx`
- Modify: `components/home/Hero.tsx`, `app/globals.css`, `scripts/verify-simplification.sh` (C27 adds `components/home/GetInTouch.tsx`)

**Interfaces:**
- Consumes: Task 5 `tiltAngle`, `foilOffset`, `pointerTilt`, `easeToward`, `--holo-foil` grain classes, `public/home/holo-soft.webp`; Task 4 `copyAnnouncement`; Task 1 `COPY_HOLD_MS`; `IconSwap` (`components/common/IconSwap.tsx`); `Button`.
- Produces:
  - `<Hologram />` (client): fills its cell exactly, under the grid lines (inside them), `pointer-events: none`, `aria-hidden`. Layers back to front: the baked foil (`<img src="/home/holo-soft.webp" alt="">` sized to `3 × max(w, h)`, centred, opacity 0.82, saturation already baked), the glint (`linear-gradient(100deg, #fff0 22%, #ffffffa0 48%, #fff0 72%)` at opacity 0.8, `mix-blend-mode: soft-light`, width `3w`, left `−w`: wider stops replace the mockup's live blur), the tint (opacity 0.55), `.holo-grain`, `.holo-grain-fine`. Tilt: pointer anywhere on `[data-hero]` (`pointerTilt` against the hero's rect), eased with `easeToward`, foil and glint moved with `translate` from `foilOffset(tiltAngle(0, tx, ty), ty, { reach: max(w, h), glintGain: 0.9 * w, glintReach: w })`; the rAF runs only while settling (stops when `|dx| + |dy| <= 0.001`) and writes only changed values; no listeners under reduced motion; sizes from a `ResizeObserver`. The hologram keeps its pastel colours in dark mode.
  - `<CopyEmailButton size="sm" | "xl" showAddress?: boolean />` (client): a `Button variant="secondary"`; label is the address in mono `text-meta` when `showAddress`, else "Copy email"; a Phosphor `Copy` icon that `IconSwap`s to `Check` for `COPY_HOLD_MS` on success; a polite `sr-only` `role="status"` region that is cleared, then filled 50ms later with `copyAnnouncement(ok, contactEmail)`. On a rejected `navigator.clipboard.writeText` (or no `navigator.clipboard`) it announces the failure and keeps the copy icon.
  - `<GetInTouch />` in `[data-cell="contact"]`: `<Hologram />`, then `Button` (default variant, default size, `asChild`) "Get in touch" with Phosphor `ArrowUpRight` linking `mailto:${contactEmail}`, and under it `<CopyEmailButton size="sm" showAddress />`.

- [ ] **Step 1: Build the three components** and place `GetInTouch` in `Hero`; add `components/home/GetInTouch.tsx` to `CTA_FILES` in C27.
- [ ] **Step 2: Run the gates and build.** Expected: pass; `scripts/check-starter-pack-bundle.sh` still exits 0.
- [ ] **Step 3: Manual check for Shashwat** (write it into the handoff's checklist, do not run a browser): on `http://` from another device (clipboard refused) the copy button announces "Couldn't copy. The address is contact@shashwa7.in" and shows no tick (Review Focus 1).
- [ ] **Step 4: Commit.** `git commit -m "Add the Get in touch cell: grainy hologram, mail and copy buttons"`.

**Checkpoint B** (end of session 2): gates, `npm run build`, both bundle scripts, review of Tasks 6 to 10 (request a code review with `superpowers:requesting-code-review`), handoff, commit. Next: Task 11.

---

## Chunk C: Sections, footer, dock

### Task 11: The section cell, Work, Writing and Projects

**Files:**
- Create: `components/layout/SectionGlyph.tsx`, `components/home/HomeSection.tsx`, `components/home/RowLink.tsx`, `components/home/WorkSection.tsx`, `components/home/WritingSection.tsx`, `components/home/ProjectsSection.tsx`
- Modify: `components/layout/SectionLabel.tsx` (renders `SectionGlyph`; output unchanged), `components/common/MarginNote.tsx`, `app/page.tsx`, `app/globals.css`
- Delete: `components/ExperienceWork.tsx`, `components/Writing.tsx`, `components/Projects.tsx`

**Interfaces:**
- Produces:
  - `SectionGlyph({ label }: { label: string })`: the 3x3 glyph exactly as `SectionLabel` draws it today (FNV-1a hash, bits 4 to 7 forced on, `.section-glyph`, `data-on`, `--dot`); `SectionLabel` uses it. `/cv`, `/swoopy`, `/shelf` render the same markup as before.
  - `HomeSection({ id, title, count, href?, linkLabel?, children })` (server): a full-width row, `grid-template-columns: 30.3% minmax(0, 1fr)` from 1024px, a `--line` hairline on top and the L1 line between the cells. Label cell (`section-head`, so the glyph ripples on hover): padding `32px pad 64px`, min-height 220px, a column with `space-between`; top: the meta row (`SectionGlyph`, `.section-no` with a mono modifier `.section-no-mono` in `text-meta`, `.section-leader`, the count in mono `text-meta`); bottom-left: `<h2 className="font-dot text-title">{title}</h2>`. With `href`, the whole label cell is a `next/link` with `aria-label={linkLabel}`, a 40px arrow (viewBox 32, path `M9 23 23 9M11 9h12v12`, stroke 2.25, square caps) at the title row's right end that moves 3px up-right on hover (`--duration-base`, transform only), a `--cell-hover` tint on hover and a 2px ink outline offset −2px on focus. Content cell: padding `32px 48px 64px` (`--s-4`, `--s-5`, `--s-6`), `@container`, children at `max-w-(--measure)`.
  - `RowLink({ href, title, meta, description?, media?, noteId?, noteIndent? })`: flex row, gap 16, 24px above and below a `--line-soft` hairline (first flush top, last flush bottom, no hairline), `media` (e.g. a 32px logo, radius 6, ring), title sans `text-row` weight 500 with underline on hover, `meta` mono `text-meta` tabular, `description` sans `text-body` muted 8px below, max 60ch; renders `<MarginNote id={noteId} />` when given.
  - Sections: `WorkSection` (id `experience`, "Work", count `${organizations.length} roles`, rows: logo, name, `formatPeriod(period)`, `summary`, margin notes as today); `WritingSection` (id kept from `Writing.tsx`, "Writing", count `${posts.length} latest`, `href="/blogs"`, `linkLabel="All writing"`, rows: title, "Mon YYYY"; returns null with no posts as today); `ProjectsSection` (id `projects`, "Projects", count `${shown.length} of ${sideProjects.length}`, `href="/projects"`, `linkLabel="All projects"`, rows from `homeProjects(sideProjects)`: title, date, `tagline`, `projectHref(p)`).
  - `MarginNote`: ink `text-signal` (was amber 700/300); the absolute right-margin placement switches from `lg:` to a container query on the content cell, `@min-[55rem]:` (the measure plus room for the 96px note), inline below the row otherwise.

- [ ] **Step 1: Extract `SectionGlyph`** and run `npm test && npx tsc --noEmit` (no output change for `/cv`, `/swoopy`, `/shelf`).
- [ ] **Step 2: Build `HomeSection`, `RowLink` and the three sections**; swap them into `app/page.tsx` in the existing order; delete the three old components; update `MarginNote`.
- [ ] **Step 3: Run the gates and build.** Expected: pass. `grep -rn "ViewAllLink" components app` still finds its other users (keep the component if any remain).
- [ ] **Step 4: CLAUDE.md.** In "No rails, no bands", add the homepage-only exception: the first-screen grid and the section rows are hairlines drawn from cell edges, not bands; `Rails`, `Band`, `BandLabel` and `PageBand` stay deleted. In the section label bullet, add that on the homepage the title sits at the label cell's bottom-left in Doto and the number is mono. In "Margin notes", spearmint and the container query.
- [ ] **Step 5: Commit.** `git commit -m "Put Work, Writing and Projects on the grid"`.

### Task 12: Currently, Questions and Say hi

**Files:**
- Create: `components/home/CurrentlySection.tsx`, `components/home/QuestionsSection.tsx`, `components/home/SayHi.tsx`, `lib/faqs.ts`
- Modify: `components/ui/button.tsx` (size `xl`), `app/globals.css` (tactile block: `xl` radius 11px; `.card-tactile`), `app/page.tsx`, `scripts/verify-simplification.sh` (C27)
- Delete: `components/Currently.tsx`, `components/Faq.tsx`, `components/Closing.tsx`, `components/CardNudge.tsx` (and CSS only it used; leave `components/card/CardFan.tsx` and the `ui/accordion` component, which `/swoopy` uses)

**Interfaces:**
- Consumes: `HomeSection`; `currently` (`lib/currently.ts`), `StackIcon`; `faqLd` (`lib/seo`); `socialLinks` with `label` and `handle` (Task 4), `SOCIAL_ICONS`; `CopyEmailButton` (Task 10).
- Produces:
  - `Button` size `xl`: `"h-(--h-xl) gap-2.5 px-6 text-body"` (48px on desktop, 44 to 52.8px on phones from Task 1's `--h-xl`); C26 stays at 0 (no `text-[`, `rounded-[`, `scale-[`, `ring-[`).
  - `lib/faqs.ts`: `export const faqs: { q: string; a: string }[]` (the five from `Faq.tsx`, verbatim).
  - `CurrentlySection` (id kept, "Currently", count `${total} tools` summed from `currently.stack`): labelled rows Core, Backend, Testing (label column 96px, mono `text-meta`, natural case); chips `chip-tactile` at `h-7.5` with `StackIcon`. The Reading row is gone (spec). Phone fold comes in Task 16.
  - `QuestionsSection` (id `faq`, "Questions", count `${faqs.length}`): native `<details name="faq">`, the first `open`; summary sans `text-row` weight 500 with a "+" that turns 45deg (`--duration-fast`, transform); answers `text-body`, max 64ch; keeps emitting `faqLd(faqs)`.
  - `SayHi` (id `contact`, "Say hi", count = `contactEmail`, no headline): `Button size="xl" asChild` "Email me" (mailto) and `<CopyEmailButton size="xl" />`; then three link cards from `socialLinks` (`.card-tactile`: the surface recipe, radius 14px, 1px press, min-height 168px, padding 18px; Phosphor icon top-left 28px, `ArrowUpRight` top-right 28px moving 3px up-right on hover, `label` sans `text-row` weight 500 and `handle` mono `text-meta` at the bottom; the whole card is the link, `target="_blank" rel="noopener noreferrer"`), three columns.
  - C27: remove `components/Closing.tsx` and `components/CardNudge.tsx` from `CTA_FILES`; add `components/home/SayHi.tsx`.

- [ ] **Step 1: Add the `xl` size and `.card-tactile`**; run `bash scripts/verify-simplification.sh` (C26 at 0).
- [ ] **Step 2: Build the three sections and `lib/faqs.ts`**, swap them into `app/page.tsx`, delete the old components and `CardNudge`, update C27.
- [ ] **Step 3: Run the gates and build.** Expected: pass. `grep -rn "CardNudge\|LaunchNudge" app components lib scripts` finds nothing but comments; fix the comments in `components/card/CardFan.tsx` and `app/globals.css` that name them.
- [ ] **Step 4: CLAUDE.md.** Rewrite "The closing section has no headline" for Say hi (two `xl` buttons, three link cards, still no headline); add the `xl` size to the Button bullet; note that `CardNudge` and `LaunchNudge` were removed on 2026-12-10 at Shashwat's request.
- [ ] **Step 5: Commit.** `git commit -m "Put Currently, Questions and Say hi on the grid; add the xl button"`.

### Task 13: The footer

**Files:**
- Modify: `components/Footer.tsx`, `app/globals.css` (`.site-footer`), `CLAUDE.md`

**Interfaces:**
- Consumes: `footerSite`, `footerExtras`, `socialLinks` (`label`, `handle`), `contactEmail`, `LICENSE_URL`, `ROLE`, `LEDE` (`lib/homepage/content.ts`), `<IstClock />`.
- Produces: `<Footer />` (server, still rendered once from `app/layout.tsx` on every route). From 1024px four cells at `30.3% 17.7% 26.5% 25.5%`, a `--line` rule on top and hairlines between the cells, cell padding `1.5 pad / pad / 2.5 pad`:
  1. Identity: the small lockup "offcod8." (DM Sans 600, 28px, `tracking-wordmark`, the full stop `--signal`) and "/ creatives" (italic, 400, muted); `ROLE + "."`; `LEDE`; `<IstClock />` · "● Open to work" in `--signal` (mono `text-meta`).
  2. Site: `footerSite` (sans `text-ui` links; a mono `text-meta` label "Site").
  3. Elsewhere: GitHub, LinkedIn, X (from `socialLinks`, `label` plus `handle` right-aligned in mono) and Email (`contactEmail` in mono).
  4. Extras: `footerExtras` (For agents shows "llms.txt" in mono).
  Then the bar across the full width with a rule on top: "© {year} Shashwat Tripathi" and the "MIT License" link (`LICENSE_URL`, kept at Shashwat's request) on the left, "Back to top ↑" (`href="#top"`, an `id="top"` on the body's first element if none exists) on the right; bottom padding clears the dock (`pb-28`).
  No amber anywhere in the footer. The old brand-mark mask, "Studio" copy and `Label` usage go.

- [ ] **Step 1: Rewrite `Footer.tsx`** and its CSS.
- [ ] **Step 2: Run the gates and build.** Expected: pass; `/vice-hunt` still hides the footer's surroundings as before (check `GameMode.tsx`'s hide selector still matches nothing it shouldn't).
- [ ] **Step 3: CLAUDE.md.** Update the footer notes (four cells, links from `lib/siteLinks.ts`, MIT link in the bar, `pb-28` clears the dock).
- [ ] **Step 4: Commit.** `git commit -m "Move the site footer onto the grid"`.

### Task 13a: The badge hangs in the contact cell (added 2026-12-10 at Shashwat's request)

Built and reviewed as `072d574`. From 1280px the badge hangs in the contact cell beside the "Get in touch" and copy buttons, never over them (`BadgeCell.clear` from `[data-badge-clear]`, card centred when there is room); the hologram is hidden there from 1280px and kept below it (Task 15's phone link uses it). The empty L3 to L4 cell in row 1 is gone: the contact cell spans L3 to the edge at every desktop width, and `cellAt` merges row 1's last two columns. The brief is kept in the SDD workspace (`task-13a-brief.md`).

### Task 14: The dock hides on the homepage's first screen

**Files:**
- Create: `components/home/DockAway.tsx`
- Modify: `components/home/Hero.tsx`, `app/globals.css` (Dock block), `CLAUDE.md`

**Interfaces:**
- Consumes: `HERO.dockRevealAt` (0.85); the `.no-script` precedent (`components/NoScript.tsx`, `body:has(.chapter-dock):not(:has(.no-script))`).
- Produces: the hero is server-rendered with `data-dock-away`. `<DockAway />` (client, inside `Hero`) watches a 1px sentinel placed at 85% of the hero's height with an `IntersectionObserver`: once the sentinel has scrolled above the viewport it removes `data-dock-away` from the hero, and adds it back when the visitor returns. CSS in the Dock block (outside `@layer`, like the rest of it):
  - `body:has([data-dock-away]):not(:has(.no-script)) .dock` → `translate: 0 24px; opacity: 0; visibility: hidden; pointer-events: none`, with `transition: translate var(--duration-slow) var(--ease-out), opacity var(--duration-base) var(--ease-out), visibility 0s linear var(--duration-slow)` (visibility flips at the end when hiding and at once when showing).
  - The same selector on `.dock-blur` → `visibility: hidden` and `translate: 0 100%` (never `opacity`, `filter` or `mask` on `.dock-wrap`, and no transform on `.dock-wrap` either, since it is the containing block question for the fixed `.dock-blur`).
  - Under `prefers-reduced-motion: reduce`: no translate; opacity over `--duration-base` only (declared explicitly: the global reduce rule already drops transform transitions).
  Other routes are unaffected because only the homepage renders `[data-dock-away]`.

- [ ] **Step 1: Build `DockAway`** and the CSS.
- [ ] **Step 2: Run the gates and build.** Expected: pass; verify check C30 still passes.
- [ ] **Step 3: Manual check for Shashwat** (into the handoff checklist): on `/`, Tab from the top never lands on a dock button while it is hidden; scrolling past 85% of the first screen brings it up and it is reachable; with JavaScript off the dock shows (Review Focus 5).
- [ ] **Step 4: CLAUDE.md.** Add to the dock bullet: hidden on the homepage while the first screen is in view (`data-dock-away`, `DockAway.tsx`, 85%), slides up 24px over `--duration-slow`, fades under reduced motion, kept for visitors without JavaScript.
- [ ] **Step 5: Commit.** `git commit -m "Hide the dock on the homepage's first screen"`.

**Checkpoint C** (end of session 3): gates, build, bundle scripts, review of Tasks 11 to 14, handoff, commit. Next: Task 15.

---

## Chunk D: Phones and gates

### Task 15: The first screen on phones (320 to 1023px)

**Files:**
- Modify: `app/globals.css` (Homepage grid block, below 1024px), `components/home/Hero.tsx`, `components/home/GetInTouch.tsx`, `components/home/Hologram.tsx`, `components/home/Matrix.tsx`, `components/home/HeroInteractions.tsx`, `components/home/Wordmark.tsx`

**Interfaces:**
- Consumes: Task 1's phone scale (`--fs-*`, `--s-*`, `--m`), every Chunk B component.
- Produces, below 1024px (one arrangement from 320 to 1023, scale capped past 430; centre the layout at `max-width: 473px` (430 × 1.1) with plain paper margins beyond):
  - Grid columns: `--m`, then up to the middle line at 60% of the width, then to the right margin line, then `--m`. Rows: identity | Get in touch; wordmark | "/ creatives"; lede | index; stats row A (1M+ | 12+); stats row B (5+ yrs, full width); key; timeline; strip (`round(48·k)` tall, `--duration-ticker`). Lines: both margin lines from the top to the strip, the middle line only through the rows where two cells sit side by side (identity to stats row A), and every row line. Nothing else.
  - Identity: name, `ROLE`, then two mono lines: the clock, "● Open to work".
  - Get in touch: the hologram cell (middle line to the right margin line, top edge to the first row line) is itself the link: a phone-only `<a href="mailto:…">` covering the cell with "Get in touch" and an `ArrowUpRight` at its bottom-left; the desktop buttons are `max-lg:hidden`, the phone link `lg:hidden`. The foil drifts on its own (`translate(18%, 10%)`, `--duration-holo-drift`, `cubic-bezier(0.37, 0, 0.63, 1)`, added as `ease.drift` in `lib/motionVariants.ts` mirrored as `--ease-drift` in `app/globals.css`, infinite alternate); no glint, no fine grain; `animation: none` under reduced motion; no tilt listeners on phones.
  - Wordmark fitted between the left margin line and the middle line; "/ creatives" from the middle line to the right margin line (`Wordmark.tsx` reads its own cell boxes, so only CSS changes are expected).
  - Index: `text-ui`, rows `calc(23px * k)` tall (`clamp(18.9px, 5.897vw, 25.3px)`), counts mono.
  - Stats 2 + 1: all three numerals at `text-numeral` (one size), captions one line; one hairline between the rows.
  - Timeline: the key line above it (wrapping if needed); the matrix SVG inside a horizontal scroller (only it scrolls sideways): `overflow-x: auto; overscroll-behavior-x: contain; scrollbar-width: none`, `tabindex="0"`, `aria-label="Timeline, {start} to now. Scroll sideways."`, the SVG `width: calc(var(--months) * 9px * k + 20px)`; it opens scrolled to the end (now) and carries a 36px fade mask on whichever edge has more (`.at-start` / `.at-end`, 2px tolerance, updated on scroll); its bottom touches the strip. Tap on a lit dot shows the tooltip inside the scroller (hidden on scroll). `HeroInteractions` does these on phones; the highlight and focus stay desktop-only.
  - No badge (unchanged).

- [ ] **Step 1: Write the phone CSS and the component changes.**
- [ ] **Step 2: Run the gates and build.** Expected: pass.
- [ ] **Step 3: Commit.** `git commit -m "Lay out the homepage's first screen for phones"`.

### Task 16: Sections and footer on phones; the overflow audit

**Files:**
- Create: `scripts/overflow-audit.js`
- Modify: `app/globals.css`, `components/home/HomeSection.tsx`, `components/home/CurrentlySection.tsx`, `components/home/SayHi.tsx`, `components/Footer.tsx`

**Interfaces:**
- Produces, below 1024px:
  - Sections: the head on top (the meta row: glyph, number, count right-aligned; then the Doto title), content below, `calc(30px * k)` side padding; no vertical lines, no hairlines between rows (`--s-3` of space instead); dates under titles. Writing and Projects: the whole head is the link, with the arrow. Titles stay at `text-title` (30px floor); the audit below proves none overflows at 320.
  - Currently: the Core row shown; Backend and Testing inside a phone-only `<details>` summarised "Backend and testing · {count}" (the desktop rows are `max-lg:hidden`, the fold `lg:hidden`).
  - Say hi: both buttons full width, stacked (`xl` height from `--h-xl`, at least 44px); the three links as one grouped card with three rows (`min-height: max(52px, calc(58px * k))`, `--line-soft` between rows).
  - Footer: identity across both columns; Site | Elsewhere side by side; Extras inline across; the bar; one rule only, at the top; links at least 36px tall; bar bottom padding clears the dock.
  - `scripts/overflow-audit.js`: a DevTools console snippet ported from the phone mockup's audit (facts §1.9): it walks `main` and `footer`, skips the strip, the hologram, SVGs, the tooltip and closed `<details>`, and logs each element that sticks out of the viewport or spills its own box (`scrollWidth > clientWidth + 1` with visible overflow), then the count. A header comment says how to run it: DevTools device mode at 320x568, 375x667, 375x812, 390x844, 430x932 and 1024x768, paste, read the count (expected 0), and again with every `<details>` opened.

- [ ] **Step 1: Write the phone CSS, the Currently fold, the Say hi group and the footer layout.**
- [ ] **Step 2: Write `scripts/overflow-audit.js`**; check it parses: `node --check scripts/overflow-audit.js`.
- [ ] **Step 3: Run the gates and build.** Expected: pass.
- [ ] **Step 4: Add the audit to the handoff's checklist for Shashwat** (the six sizes, Review Focus 4).
- [ ] **Step 5: Commit.** `git commit -m "Lay out the homepage sections and footer for phones; add the overflow audit"`.

### Task 17: Gates, docs, agent memory and the first-load check

**Files:**
- Modify: `scripts/verify-simplification.sh`, `app/markdown/route.ts`, `data/agent-memory.md`, `CLAUDE.md`, `docs/design-system.md`, `docs/HANDOFF.md`

**Interfaces:**
- Produces, verify checks (use the script's `absent` and `count` helpers):
  - **C33 "old hero gone"**: absent `components/About.tsx`, `components/common/StatsTicker.tsx`, `components/LocalTime.tsx`, `components/LaunchNudge.tsx`, `components/CardNudge.tsx`, `components/Closing.tsx`; count 0 of `data-badge-line|starter-pack-hang|tickerStats` in `app components lib`.
  - **C34 "spearmint on the homepage"**: count 0 of `amber-|#b45309|--amber` in `components/home`, `components/Footer.tsx`, `components/common/MarginNote.tsx`, `components/starter-pack`, `app/page.tsx`.
  - **C35 "grid stays on the homepage"**: count 0 of `.tsx` files outside `components/home/` and `app/page.tsx` that use `home-hero`, `home-row` or import from `components/home/` (`components/Footer.tsx` may import nothing from there; it reads `lib/homepage/content.ts`).
- `app/markdown/route.ts`: title and blockquote use the new positioning ("Design engineer", `LEDE`); "At a glance" reads `stats` from `lib/stats.ts` (1M+, 12+, 30+, 5+ yrs) instead of hard-coded strings; keep "Currently building" omitted when no org is current.
- `data/agent-memory.md`: "Who Shashwat is" (design engineer, the lede), "Proof points" ("5+ yrs building web apps"), no GTA or Diwali easter eggs, the footer's links (Coffee, Souvenir card, Play Vice Hunt, llms.txt), no em-dashes.
- `CLAUDE.md`: the source-of-truth table (`components/About.tsx` row → `components/home/` and `lib/homepage/content.ts`); the "Useful entry points" homepage line (Hero, the six sections); the type rule and spearmint scope (homepage and footer); remove any remaining references to deleted files.
- `docs/design-system.md`: `--signal`, the grid colours, the three-face rule with the `meta`/`ui`/`body`/`row`/`title`/`numeral` keys, the spacing scale.

- [ ] **Step 1: Add C33 to C35** and run `bash scripts/verify-simplification.sh`. Expected: "All checks pass." Then prove each can fail: temporarily add `amber-700` to `components/home/Hero.tsx`, run, see C34 fail, revert.
- [ ] **Step 2: Update the markdown route, the agent memory, CLAUDE.md and the design-system doc.** `grep -rn "—" data/agent-memory.md lib/homepage components/home components/Footer.tsx` returns nothing.
- [ ] **Step 3: Full gates.** Run: `npm test && npx tsc --noEmit && npm run lint && bash scripts/verify-simplification.sh && npm run build && bash scripts/check-starter-pack-bundle.sh && bash scripts/check-vice-hunt-bundle.sh && bash scripts/home-first-load.sh`. Expected: all pass; lint at 0 errors.
- [ ] **Step 4: Compare first-load JS** with the Task 1 baseline. Equal or smaller passes. If it grew, list the chunks that grew (diff the chunk lists) and report the numbers to Shashwat before the PR rather than shipping silently.
- [ ] **Step 5: Final review.** Request a whole-branch review with `superpowers:requesting-code-review` against the spec; fix small findings, record the rest in the handoff.
- [ ] **Step 6: Handoff.** `docs/HANDOFF.md`: what shipped and how it was verified, the open findings, and Shashwat's manual checklist (the six audit sizes in light and dark, the copy failure on http, the dock by keyboard and without JavaScript, the hologram and badge at 1280 and 1440, the 1024 to 1279 empty badge cell, the matrix dot size note from Task 8, and whether the ChatBot bubble or a margin note collides with the grid, the strip or the Say hi cards).
- [ ] **Step 7: Commit.** `git commit -m "Gate the new homepage; update docs, agent memory and the markdown route"`. Do not push; ask Shashwat about the PR.

**Checkpoint D**: the branch is ready for Shashwat's visual pass and the PR (stacked on `homepage-removal`).
