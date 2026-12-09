# Org Page Trim Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make `/work/<org>` minimal: products linked from the intro sentence, one meta line, no index, no boxed tags or chips, lighter diary entries.

**Architecture:** Two pure helpers in `lib/orgIntro.ts` (split the intro into text and product links; word the engagement) carry the logic and the tests. A shared `MetaLine` / `MetaLink` pair, lifted out of `CaseStudy.tsx`, draws every `·`-separated meta line. The org page and `DiaryEntry` are then rewritten on top of those.

**Tech Stack:** Next.js 16 App Router, React 19, TypeScript, Tailwind 4 (configured from `tailwind.config.ts`), vitest, `@phosphor-icons/react/ssr`.

**Spec:** `docs/superpowers/specs/2026-12-09-org-page-trim-design.md`

## Global Constraints

- No em-dashes in any user-facing copy (CLAUDE.md).
- Phosphor icons only from `@phosphor-icons/react/ssr`; stack marks only through `components/common/StackIcon.tsx`.
- No arbitrary `text-[Npx]`; use the type scale (`text-2xs` … `text-4xl`).
- No literal easings or durations in components; use the existing `duration-*` / `ease-*` utilities.
- Links are underlined `underline decoration-border-strong underline-offset-4`, foreground ink, `group-hover:decoration-foreground`.
- Whenever a fact about Shashwat changes, `data/agent-memory.md` changes in the same commit.
- `scripts/verify-simplification.sh` must exit 0 before any change to `app/`, `components/` or `lib/` is done.
- Stage files by name; never `git add -A`.

## Review Focus

- **A one-entry diary (Cope Studio):** needs no `mention`; its intro renders as plain text and nothing links to a missing anchor. Pinned by the data test in Task 1.
- **A mention that appears twice, or not at all, in the description:** the link lands on the wrong words or silently vanishes. Pinned by the data test (exactly once) in Task 1.
- **Mentions given in a different order than they appear in the text:** segments must still come out in text order and join back to the exact description. Pinned in Task 1.
- **An org with no diary:** keeps its highlights, now as a plain list. Covered by `npm run build` prerendering every org (Task 4).
- **A narrow screen (320px):** the meta lines wrap instead of overflowing. `MetaLine` uses `flex-wrap` (Task 2); Shashwat checks visually.

---

### Task 1: Intro helpers, mentions and Dehidden's intro

**Files:**
- Create: `lib/orgIntro.ts`
- Test: `lib/orgIntro.test.ts`
- Modify: `lib/diaryData.ts` (type `TDiaryEntry` and the shopos / dehidden entries)
- Modify: `lib/workData.ts` (dehidden `description`)
- Check: `data/agent-memory.md`

**Interfaces:**
- Produces:
  - `type IntroSegment = string | { id: string; phrase: string }`
  - `splitMentions(text: string, mentions: { id: string; phrase: string }[]): IntroSegment[]`: segments in text order; phrases not found are skipped; joining strings and `phrase`s gives back `text`; `[]` mentions gives `[text]`. Empty strings are not emitted.
  - `engagementLabel(employment?: "full-time" | "contract" | "internship", workMode?: "onsite" | "remote" | "hybrid"): string | null`: `"Full-time, onsite"`, `"Contract, remote"`, `"Internship"`, `"Remote"` (mode only), `null` (neither).
  - `TDiaryEntry.mention?: string`: the exact phrase in the org's `description` that names this entry.

- [ ] **Step 1: Write the failing tests** in `lib/orgIntro.test.ts`

```ts
import { describe, it, expect } from "vitest";
import { splitMentions, engagementLabel } from "./orgIntro";
import { diaries } from "./diaryData";
import { getOrganization } from "./workData";

const join = (segs: ReturnType<typeof splitMentions>) =>
  segs.map((s) => (typeof s === "string" ? s : s.phrase)).join("");

describe("splitMentions", () => {
  it("returns the text alone with no mentions", () => {
    expect(splitMentions("Hello.", [])).toEqual(["Hello."]);
  });
  it("links phrases in text order whatever order they are given in", () => {
    const segs = splitMentions("A and B and C.", [
      { id: "c", phrase: "C" },
      { id: "a", phrase: "A" },
    ]);
    expect(segs).toEqual([{ id: "a", phrase: "A" }, " and B and ", { id: "c", phrase: "C" }, "."]);
  });
  it("skips a phrase that is not in the text and keeps the text whole", () => {
    const text = "Sloosh for creators.";
    const segs = splitMentions(text, [{ id: "x", phrase: "Nope" }, { id: "s", phrase: "Sloosh" }]);
    expect(join(segs)).toBe(text);
    expect(segs.filter((s) => typeof s !== "string")).toEqual([{ id: "s", phrase: "Sloosh" }]);
  });
});

describe("engagementLabel", () => {
  it.each([
    ["full-time", "onsite", "Full-time, onsite"],
    ["contract", "remote", "Contract, remote"],
    ["internship", undefined, "Internship"],
    [undefined, "remote", "Remote"],
    [undefined, undefined, null],
  ] as const)("%s + %s", (e, m, out) => {
    expect(engagementLabel(e, m)).toBe(out);
  });
});

describe("org intros name their products", () => {
  for (const diary of diaries.filter((d) => d.featured.length > 1)) {
    it(`${diary.org}: every entry's mention appears exactly once`, () => {
      const description = getOrganization(diary.org)?.description ?? "";
      for (const entry of diary.featured) {
        expect(entry.mention, `${entry.id} has no mention`).toBeTruthy();
        const first = description.indexOf(entry.mention!);
        expect(first, `${entry.id}: "${entry.mention}" not in description`).toBeGreaterThan(-1);
        expect(description.lastIndexOf(entry.mention!)).toBe(first);
      }
      const segs = splitMentions(description, diary.featured.map((e) => ({ id: e.id, phrase: e.mention! })));
      expect(join(segs)).toBe(description);
      expect(segs.filter((s) => typeof s !== "string")).toHaveLength(diary.featured.length);
    });
  }
});
```

- [ ] **Step 2: Run and see it fail**

Run: `npx vitest run lib/orgIntro.test.ts`
Expected: FAIL, cannot resolve `./orgIntro`.

- [ ] **Step 3: Implement `lib/orgIntro.ts`** with the two functions above. `splitMentions`: find each phrase's first index, drop missing ones, sort by index, then slice the text between them.

- [ ] **Step 4: Add the data**
  - `TDiaryEntry` gains `mention?: string` with a one-line doc comment ("The exact phrase in the org's description that names this entry; the org page links it to the entry.").
  - shopos: `sloosh` → `"Sloosh"`, `spacelab` → `"Spacelab"`, `shopos` → `"the ShopOS app"`.
  - dehidden `description` becomes exactly: `Four years building AI and Web3 products at Dehidden: the PlayAI product line, NFT launches with Coinbase × Polygon, Polygon Copilot, NFT Wrapped 2022 and Dehidden Quest at Web3Conf.`
  - dehidden mentions: `playai` → `"the PlayAI product line"`, `coinbase-polygon-nft` → `"NFT launches with Coinbase × Polygon"`, `polygon-copilot` → `"Polygon Copilot"`, `nft-wrapped` → `"NFT Wrapped 2022"`, `dehidden-quest` → `"Dehidden Quest at Web3Conf"`.
  - `data/agent-memory.md`: no new fact is introduced; confirm its Dehidden section names the same five and leave it unless something contradicts.

- [ ] **Step 5: Run and see it pass**

Run: `npx vitest run lib/orgIntro.test.ts && npm test`
Expected: all pass (553 + the new ones).

- [ ] **Step 6: Commit**

```bash
git add lib/orgIntro.ts lib/orgIntro.test.ts lib/diaryData.ts lib/workData.ts
git commit -m "Org intro helpers, product mentions and Dehidden's intro"
```

### Task 2: Shared meta line

**Files:**
- Create: `components/common/MetaLine.tsx`
- Modify: `components/project/CaseStudy.tsx:56-116` (use it; no visual change)

**Interfaces:**
- Produces:
  - `MetaLine({ items, className }: { items: React.ReactNode[]; className?: string })`: drops falsy items, renders the rest in `flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground` with an `aria-hidden` `·` in `text-border-strong` between them. Server component.
  - `MetaLink({ href, label }: { href: string; label: string })`: external link (`target="_blank" rel="noopener noreferrer"`), the case-study link markup moved verbatim (underlined label, `ArrowUpRight size={12} aria-hidden`).

- [ ] **Step 1: Create `MetaLine.tsx`** by moving the separator loop and the link markup out of `CaseStudy.tsx`.
- [ ] **Step 2: Make `CaseStudy.tsx` use `MetaLine` and `MetaLink`**; its org link and `ActiveBadge` stay as items.
- [ ] **Step 3: Verify**

Run: `npx tsc --noEmit && npx eslint components/common/MetaLine.tsx components/project/CaseStudy.tsx && bash scripts/verify-simplification.sh`
Expected: no errors, verify exit 0. On `npm run dev`, `/work/dehidden/coinbase-polygon-nft` meta line looks unchanged.

- [ ] **Step 4: Commit**

```bash
git add components/common/MetaLine.tsx components/project/CaseStudy.tsx
git commit -m "Lift the case study's meta line into MetaLine"
```

### Task 3: Org page header and intro links

**Files:**
- Modify: `app/work/[org]/page.tsx`
- Modify or delete: `components/common/OrgChips.tsx` (delete `EmploymentTag`, `WorkModeTag`, `OrgLinkChip` once unused; delete the file if nothing in it is still imported)
- Modify: `CLAUDE.md` ("Org page" entry point line)

**Interfaces:**
- Consumes: `splitMentions`, `engagementLabel` (Task 1); `MetaLine`, `MetaLink` (Task 2); `ProductMark({ src, size })`.

- [ ] **Step 1: Header.** One row: the org logo at 40px (`h-10 w-10 rounded-lg`, same `Image` as today) and the `h1` (`text-3xl font-medium tracking-tight`). Delete the icon-only `ArrowSquareOut` link.
- [ ] **Step 2: Intro.** When there is a diary with more than one entry, render `org.description` through `splitMentions(org.description, featured.filter(e => e.mention).map(e => ({ id: e.id, phrase: e.mention! })))`; each link segment is `<a href={`#${id}`}>` in foreground ink with the link underline, its `ProductMark` at 16px inline before the phrase (`inline-block align-middle mr-1`, wrapped so the mark and the phrase do not break apart: `whitespace-nowrap` on the mark plus first word is enough, or the whole link when the phrase is short). Otherwise render the description as plain text. Keep `max-w-[62ch] text-base leading-relaxed text-muted-foreground`.
- [ ] **Step 3: Meta line** under the intro: `MetaLine` with `org.role`, `engagementLabel(org.employment, org.workMode)`, `formatPeriod(org.period)` (in a `tabular-nums` span), `formatTenure(org.period)`, then `MetaLink`s: `links.web` "Site", `links.app` "App", `links.twitter` "X"; when `links` is absent and `org.link` is set, `org.link` "Site".
- [ ] **Step 4: Delete** the "Key contributions" `nav` index and the `firstSentence` helper. Without a diary, the highlights become a plain section: `h2` "Highlights" (`text-2xl font-medium tracking-tight`) and the list with `CaseStudy.tsx`'s Highlights list classes; no bordered card.
- [ ] **Step 5: Diary list.** Delete the "What I built" heading row and its "N featured" count. Keep the `ol` (`divide-y divide-border`, `li` `scroll-mt-20 py-10 first:pt-0 last:pb-0`, `id={entry.id}`) and move `id="diary"` onto the `ol`. Projects keep their grid; their `h2` goes from `text-xl` to `text-2xl` so all `h2`s on the page share one size.
- [ ] **Step 6: Clean up** unused imports and the `OrgChips` exports; update CLAUDE.md's entry point line to "Org page: `app/work/[org]/page.tsx`: header (intro links each product to its entry) + projects + inline diary."
- [ ] **Step 7: Verify**

Run: `npx tsc --noEmit && npx eslint "app/work/[org]/page.tsx" && npm test && bash scripts/verify-simplification.sh`
Expected: no errors, tests pass, verify exit 0. (`DiaryEntry` still takes `index`/`total` until Task 4; keep passing them.)

- [ ] **Step 8: Commit**

```bash
git add "app/work/[org]/page.tsx" components/common/OrgChips.tsx CLAUDE.md
git commit -m "Org page: one meta line, products linked from the intro, no index"
```

### Task 4: Lighter diary entries

**Files:**
- Modify: `components/common/DiaryEntry.tsx`
- Modify: `app/work/[org]/page.tsx` (drop `index` / `total`)
- Delete if unused: `components/common/Callout.tsx`, `components/common/LiveLink.tsx`, and LiveLink's shimmer block in `app/globals.css` (~line 1343) with its token in `lib/motionVariants.ts` (~line 71) and any CSS variable mirroring it, only if `grep -rn` finds no other user.
- Modify: `docs/HANDOFF.md`

**Interfaces:**
- Consumes: `MetaLine`, `MetaLink` (Task 2).
- Produces: `DiaryEntry({ entry }: { entry: TDiaryEntry })`.

- [ ] **Step 1: Masthead.** Row `flex items-center gap-3`: `ProductMark` at 32px (when `entry.logo`) and the title as `h2` (`text-2xl font-medium tracking-tight`). Below it the summary (`text-base leading-relaxed text-muted-foreground`). Below that one row, `flex flex-wrap items-center justify-between gap-x-4 gap-y-2`: `MetaLine` with `entry.date` and, when `entry.link`, `MetaLink` "Live"; then the stack as `StackIcon` (`size={16} showLabel={false} showTooltip`) in `flex items-center gap-2 text-subtle`. No position counter.
- [ ] **Step 2: Body.** Context paragraph unchanged. The `dl` unchanged, minus the "What it does" `Label`.
- [ ] **Step 3: Impact** as `<p className="text-base leading-relaxed text-foreground"><strong className="font-semibold">Impact.</strong> {entry.impact}</p>`. Media grid unchanged.
- [ ] **Step 4: Remove** `index` / `total` from the props and from the page's call; delete the now-unused files and CSS/tokens listed above, after grepping.
- [ ] **Step 5: Verify (full gates)**

Run: `npm run build && npm test && npm run lint && bash scripts/verify-simplification.sh && bash scripts/check-gta6-bundle.sh && bash scripts/check-starter-pack-bundle.sh`
Expected: build prerenders `/work/shopos`, `/work/dehidden`, `/work/copestudio`; tests pass; lint 0 errors; every script exits 0.

- [ ] **Step 6: Handoff.** Add a section to `docs/HANDOFF.md` for this work (commits, gates and results, what Shashwat should look at: `/work/shopos`, `/work/dehidden`, `/work/copestudio`, light and dark, a narrow window).
- [ ] **Step 7: Commit**

```bash
git add components/common/DiaryEntry.tsx "app/work/[org]/page.tsx" docs/HANDOFF.md
# plus each deleted or edited file from Step 4, by name
git commit -m "Diary entries: one meta line, stack as icons, Impact as a sentence"
```
