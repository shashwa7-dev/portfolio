# Remove the Candy Theme Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** The site carries exactly two themes, light and dark, with every Candy class, style, token, component, asset, check and doc removed.

**Architecture:** Shrink the theme model first (types and tests), then strip Candy-only class tokens from TSX in two directory batches (deleting `lib/candy.ts` with its callers), then delete the Candy CSS and Tailwind config, then swap the verify gate and docs. Order matters: the `candy` Tailwind variant must outlive every `candy:` class.

**Tech Stack:** Next.js 16, React 19, Tailwind CSS 4 (configured from `tailwind.config.ts`), vitest.

**Spec:** `docs/superpowers/specs/2026-12-07-remove-candy-theme-design.md`

## Global Constraints

- Branch `remove-candy-theme` off `master`. Never stage `components/gta6/track.ts` (an unrelated uncommitted change): always `git add` explicit paths.
- No visual change to light or dark. Only Candy-only tokens are removed; no class is added or reworded.
- Candy-only class tokens (the complete list): any utility containing the `candy:` variant (including stacked ones like `hover:candy:bg-…`, `dark:candy:…`), `sticker`, `sticker-sm`, `sticker-flat`, `sticker-hover`, `tilt-a` to `tilt-i`, `tilt-md-a` to `tilt-md-i`.
- Keep the Vice Hunt creature name `"Candy gator"` (`components/gta6/game/Hud.tsx:33`) and everything under `games/`.
- Never touch identifiers that merely contain these words: `lib/card/sticker.ts` and its imports/calls (the visitor card's drawing module), any `tilt` in physics code.
- No em-dashes in comments or copy you rewrite.
- Old specs and plans under `docs/superpowers/` stay as they are. Task 1's commit also adds this plan and both 2026-12-07 specs (`remove-candy-theme-design.md`, `tactile-cta-button-design.md`).
- Every commit message ends with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Review Focus

1. A visitor whose `localStorage.theme` is `"candy"` must load in their system theme with no flash. Pinned in Task 1 (boot-script parity test with `"candy"` input).
2. Identifier collisions: `CardMinter.tsx` matches the word `sticker` through the card drawing module. Task 2a checks `git diff -- lib/card` is empty and `npx tsc --noEmit` passes.
3. Emptied conditionals: `cond && "candy:… sticker"` must disappear as a whole argument, never leave `cond && ""`. Tasks 2a/2b grep for `&& ""` and for double spaces inside class strings.
4. Light/dark unchanged: every `+` line in the TSX diff is its `-` line minus Candy tokens. Task 2a/2b reviewers check this explicitly.
5. CSS collateral: a `.dark` or `:root` rule next to a Candy block must survive. Task 3 deletes only selectors containing `[data-theme="candy"]` and declarations of `--candy-*` / `--sticker-*`.

---

### Task 1: Theme model is light and dark only

**Files:**
- Modify: `lib/theme.ts`, `lib/theme.test.ts`, `lib/commandData.ts:3,50-52`, `components/Navbar.tsx:18,240`
- Delete: `components/CandyMusic.tsx`, `public/candy-vibe.opus`

**Interfaces:**
- Produces: `type Theme = "light" | "dark"`; `THEMES: readonly Theme[]` equal to `["light", "dark"]`; `isTheme`, `resolveTheme`, `nextTheme`, `applyTheme`, `toggleCowl`, `THEME_STORAGE_KEY` unchanged in signature; `themeLabel(theme: Theme): "Light" | "Dark"`; `THEME_BOOT_SCRIPT` accepts only `"light"` / `"dark"`. Removed: `CANDY_ENABLED`, `toggleIcon` (no component calls it).

- [ ] **Step 1: Branch**

Run: `git switch -c remove-candy-theme` · Expected: `Switched to a new branch 'remove-candy-theme'`, `git status` still shows only `components/gta6/track.ts` modified.

- [ ] **Step 2: Update tests in `lib/theme.test.ts`**

- Add `it("has exactly two themes")`: `expect(THEMES).toEqual(["light", "dark"])` and `expect("CANDY_ENABLED" in themeModule).toBe(false)` (import the module as `* as themeModule`).
- Rename the "does not recognise candy while it is off" and "sends a stored candy back…" cases to "unknown stored values" cases; keep their assertions (`isTheme("candy")` false, `resolveTheme("candy", true)` is `"dark"`, `resolveTheme("candy", false)` is `"light"`).
- Keep the boot-script parity table including `["candy", true]` and `["candy", false]` rows.
- Add `expect(themeLabel("light")).toBe("Light")`, `expect(themeLabel("dark")).toBe("Dark")`.
- Delete the `toggleIcon` tests and the "treats candy as a light theme" `toggleCowl` case.

- [ ] **Step 3: Run, expect the new test to fail**

Run: `npx vitest run lib/theme.test.ts` · Expected: FAIL on "has exactly two themes" (`CANDY_ENABLED` still exported).

- [ ] **Step 4: Rewrite `lib/theme.ts`**

Drop `CANDY_ENABLED`, `ALL_THEMES`, `toggleIcon`; `THEMES = ["light", "dark"] as const`; boot script `ok=t==="light"||t==="dark"`. Rewrite the header and `toggleCowl` comments with no Candy mention: absent or unknown stored values follow the OS.

- [ ] **Step 5: Remove callers**

`lib/commandData.ts`: drop the `CANDY_ENABLED` import and the spread. `components/Navbar.tsx`: drop the `CandyMusic` import and `<CandyMusic />` (and any wrapper that only held it). Delete `components/CandyMusic.tsx` and `public/candy-vibe.opus`.

- [ ] **Step 6: Verify**

Run: `npx vitest run lib/theme.test.ts && npx tsc --noEmit` · Expected: tests PASS. `tsc` errors only in files that import `@/lib/candy` are acceptable here (fixed in Task 2a); none in `lib/theme.ts`, `lib/commandData.ts`, `components/Navbar.tsx`.

- [ ] **Step 7: Commit**

```bash
git add lib/theme.ts lib/theme.test.ts lib/commandData.ts components/Navbar.tsx components/CandyMusic.tsx public/candy-vibe.opus
git commit -m "Theme: light and dark only"
```

### Task 2a: Strip Candy classes from the homepage components and delete `lib/candy.ts`

**Files:**
- Modify: `components/About.tsx`, `AvatarHover.tsx`, `BlogPosts.tsx`, `card/CardMinter.tsx`, `CardNudge.tsx`, `ChatBot.tsx`, `CommandPalette.tsx`, `Footer.tsx`, `KeyboardShortcuts.tsx`, `LaunchNudge.tsx`, `ProjectShowcaseCard.tsx`, `ProjectsIndex.tsx`, `common/Book.tsx`, `common/OrgChips.tsx` (all under `components/`)
- Delete: `lib/candy.ts`, `lib/candy.test.ts`

**Interfaces:**
- Consumes: nothing from Task 1 beyond its commit.
- Produces: no file under `app/`, `components/`, `lib/` imports `@/lib/candy`.

- [ ] **Step 1: Remove `tilt(…)`, `tiltMd(…)`, `tint(…)` calls and their imports** in `BlogPosts.tsx`, `ProjectShowcaseCard.tsx`, `common/Book.tsx`, `common/OrgChips.tsx`. Drop the call as a whole `cn()` argument or template interpolation. Delete `lib/candy.ts` and `lib/candy.test.ts`.
- [ ] **Step 2: Strip Candy-only tokens** (Global Constraints list) from every class string in this task's files. Remove a `cond && "…"` argument whole when nothing is left; collapse leftover double spaces. Delete or rewrite comments that mention Candy.
- [ ] **Step 3: Verify**

```bash
grep -nIE "candy|\bsticker(-sm|-flat|-hover)?\b|\btilt-(md-)?[a-i]\b|lib/candy" <this task's files>   # expect only drawSticker-style identifiers in CardMinter, no class tokens
git diff --stat -- lib/card                                  # expect empty
grep -nE '&& ""|"[^"]*  [^"]*"' <this task's files>          # expect nothing new
npx tsc --noEmit && npm run lint && npm test                 # expect pass
```

- [ ] **Step 4: Commit** (explicit paths, including the two deletions) · `git commit -m "Remove Candy classes from homepage components"`

### Task 2b: Strip Candy classes from routes, shared and shelf components

**Files:**
- Modify: `app/blogs/[slug]/page.tsx`, `app/books/[slug]/page.tsx`, `app/coffee/page.tsx`, `app/not-found.tsx`, `app/shelf/page.tsx`, `app/work/[org]/page.tsx`, `components/common/{Callout,CollapsibleGrid,CopyMarkdown,mdx,MobileChapters,ProductMark,StackIcon,StickyScrollSpyTOC}.tsx`, `components/layout/Bento.tsx`, `components/project/ProjectMedia.tsx`, `components/shelf/{GearTimeline,OnRepeat,RoasterPicker,RoastExplorer,SpecList}.tsx`, `components/ui/{accordion,badge,button}.tsx`

**Interfaces:**
- Produces: `grep -rniIE "candy|\bsticker(-sm|-flat|-hover)?\b|\btilt-(md-)?[a-i]\b" app components --include='*.tsx' --include='*.ts' --include='*.mdx'` prints only the `Candy gator` line and card-module identifiers.

- [ ] **Step 1: Strip Candy-only tokens** from this task's files, same rules as Task 2a Step 2. In `components/ui/button.tsx` keep every non-Candy class exactly (the tactile restyle is a later change).
- [ ] **Step 2: Verify** with the repo-wide grep above, the `&& ""` / double-space grep on this task's files, then `npx tsc --noEmit && npm run lint && npm test` · Expected: pass.
- [ ] **Step 3: Commit** (explicit paths) · `git commit -m "Remove Candy classes from routes and shared components"`

### Task 3: Delete Candy CSS and Tailwind config

**Files:**
- Modify: `app/globals.css` (Candy token block from ~line 142, Candy prose from ~line 762, Candy stickers and tilts from ~line 1357, any other `[data-theme="candy"]` rule; line numbers are pre-change hints), `tailwind.config.ts` (the `lib/candy.ts` content comment, `colors.candy`, `borderRadius.sticker|tile|tag`, `boxShadow.sticker-*`, the `addVariant("candy", …)` plugin and its comment)

**Interfaces:**
- Consumes: Tasks 2a/2b (no `candy:` class remains, so removing the variant cannot break the build).

- [ ] **Step 1: Edit `app/globals.css`**: delete every rule whose selector contains `[data-theme="candy"]`, every `--candy-*` and `--sticker-*` declaration, and their comments. Keep `./lib/**` in Tailwind `content` (other lib files hold class strings); reword its comment.
- [ ] **Step 2: Edit `tailwind.config.ts`**: remove the listed keys; `plugins` becomes `[]`, keeping the tailwindcss-animate comment above it.
- [ ] **Step 3: Verify**

```bash
grep -niE "candy|sticker|tilt-" app/globals.css tailwind.config.ts   # expect nothing
npm run build                                                      # expect success
```

- [ ] **Step 4: Commit** · `git add app/globals.css tailwind.config.ts && git commit -m "Remove Candy styles and Tailwind variant"`

### Task 4: Gate and docs

**Files:**
- Modify: `scripts/verify-simplification.sh:84`, `CLAUDE.md:63`, `docs/design-system.md`, `.claude/skills/design-system/SKILL.md`

- [ ] **Step 1: Replace check C18** with:

```bash
count C18 "Candy theme removed"          0 bash -c 'grep -rniIE "candy|\bsticker(-sm|-flat|-hover)?\b|tilt-(md-)?[a-i]\b" app components lib tailwind.config.ts | grep -v "Candy gator" | grep -v "lib/card/" | grep -vE "components/card/CardMinter.tsx:.*[Ss]ticker\("'
```

Adjust the two identifier exclusions to whatever Task 2a's grep showed remains legitimately; the check must print PASS now and FAIL if a `candy:` class is added back (try it: add `candy:p-1` to a file, run, see FAIL, revert).

- [ ] **Step 2: Docs**: delete the "Candy is disabled" bullet in `CLAUDE.md` (keep the Vice Hunt "candy gator" text); remove Candy sections and mentions from `docs/design-system.md` and `.claude/skills/design-system/SKILL.md`. `data/agent-memory.md` has no Candy mention (checked); leave it.
- [ ] **Step 3: Full gate**

```bash
npm test && npm run lint && npm run build && ./scripts/verify-simplification.sh && ./scripts/check-gta6-bundle.sh && ./scripts/check-starter-pack-bundle.sh
```

Expected: all exit 0.

- [ ] **Step 4: Commit** · `git add scripts/verify-simplification.sh CLAUDE.md docs/design-system.md .claude/skills/design-system/SKILL.md && git commit -m "Gate and docs: Candy removed"`
