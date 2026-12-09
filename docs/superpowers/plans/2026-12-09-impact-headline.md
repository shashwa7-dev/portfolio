# Impact Headline Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Show each diary entry's Impact as a label, a short result headline and an optional muted detail line.

**Architecture:** Data split (`impact` becomes the headline, new `impactDetail`), guarded by a length test; `DiaryEntry` and the markdown route render the two parts.

**Tech Stack:** Next.js 16, React 19, Tailwind 4, vitest.

**Spec:** `docs/superpowers/specs/2026-12-09-impact-headline-design.md`

## Global Constraints

- No em-dashes in copy; type scale only (no `text-[Npx]`); `scripts/verify-simplification.sh` exits 0.
- Copy is exactly the spec's table.

## Review Focus

- An entry with `impact` but no `impactDetail` (four Dehidden entries): no empty paragraph renders. Checked in the rendered HTML in Step 5.
- An entry with no `impact` (Cope Studio): no label renders. Checked in Step 5.

---

### Task 1: Impact headline

**Files:**
- Test: `lib/orgIntro.test.ts` (append)
- Modify: `lib/diaryData.ts` (type + 8 entries), `components/common/DiaryEntry.tsx`, `app/work/[org]/markdown/route.ts:85-86`, `docs/HANDOFF.md`

- [ ] **Step 1: Failing test** `"every impact is a headline of 90 characters or fewer"`: for every featured entry with `impact`, `expect(entry.impact!.length, entry.id).toBeLessThanOrEqual(90)`.
- [ ] **Step 2:** `npx vitest run lib/orgIntro.test.ts` → FAIL on `sloosh` (and `shopos`).
- [ ] **Step 3: Data.** `TDiaryEntry` gains `impactDetail?: string` (doc: "The sentence under the Impact headline."); `impact`'s doc becomes "The result, as a short headline (90 characters at most)." Set both per the spec's table.
- [ ] **Step 4: Render.** `DiaryEntry`: when `impact`, a `div` `space-y-1 pt-2` holding `<Label>Impact</Label>`, `<p className="text-lg font-medium text-foreground text-balance">`, and, when `impactDetail`, `<p className="text-sm leading-relaxed text-muted-foreground">`. Markdown route: `**Impact.** ${[entry.impact, entry.impactDetail].filter(Boolean).join(" ")}`.
- [ ] **Step 5: Verify.** `npm test` (all pass), `npx tsc --noEmit`, eslint on the three files, verify exit 0; curl `/work/dehidden` and `/work/copestudio` on the dev server: 5 and 0 "Impact" labels, no empty `<p>`.
- [ ] **Step 6: Commit** the five files by name, with a HANDOFF line.
