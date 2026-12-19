# Blog kit Part 4: the `blog-kit` skill and its check. Implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. In this repo, work lean (memory `lean-plan-execution`): tasks back to back, a commit each, the gates once at the end.

**Goal:** Write the blog kit's rules down as a repo skill that agents follow by default when they write or audit a post, and add verify check C38 for literal colours and pixel sizes in posts.

**Architecture:** One skill file, `.claude/skills/blog-kit/SKILL.md`. It holds the decisions (which component for which idea, captions, limits, failure modes, the audit workflow, a checklist) and links to `docs/design-system.md` "Blog posts" for the full reference. A vitest drift test keeps the skill in step with the code: every kit component registered in `components/common/mdx.tsx` is named, and the limits table matches the `*_LIMITS` constants. C38 in `scripts/verify-simplification.sh` greps posts and the blog components. It does not repeat `lib/blog/posts.test.ts` (no bare `<Image>`, no `text` fences, `Still` captions), which already keeps posts on the kit. The skill points at that test.

**Tech Stack:** Markdown skill file, vitest (node env, `lib/**/*.test.ts`), bash + BSD awk/grep (macOS).

**Spec:** `docs/superpowers/specs/2026-12-18-blog-kit-design.md`, section 9 and "Plan shape" item 4. Also read `docs/design-system.md` "Blog posts" (the facts the skill condenses) and `docs/blog-kit-handoff.md` "Start here".

## Global Constraints

- No em-dashes anywhere in the skill or the docs (CLAUDE.md copy rule).
- Skill frontmatter: `name: blog-kit`; `description` starts "Use when", says when to use the skill rather than summarising it, and stays under 1024 characters (superpowers:writing-skills conventions).
- The skill states facts the code enforces. Where code holds a number, the skill copies it, and the drift test pins it.
- Colour: site tokens only; `--signal` is the one accent; `--destructive` only through Flow's `fails`. Type: no `text-[Npx]`; Doto never appears inside a post.
- Figures are a parent tag with part tags carrying **string attributes**: `next-mdx-remote` keeps `blockJS` on, so `{...}` expressions are stripped.
- New figures and captions are shown to Shashwat before they go into a post (handoff, Part 3). Do not restyle Sequence or Flow (memory `editorial-figures-stay-simple`). Do not drive a browser to check the look; Shashwat checks visually (memory `no-browser-verification-steps`).
- `data/agent-memory.md` does not change (no portfolio facts change).

## Review Focus

1. **An anchor link or issue number in a post** (`[see](#bad)`, `href="#add"`, "PR #123"): reads as hex but is not a colour. C38 must not trip. Pinned by the Task 1 probe.
2. **A hex colour inside a code fence or inline code** in a post about CSS: it is shown as code, not used as paint. C38 must not trip. Pinned by the Task 1 probe.
3. **A new kit component registered in `mdx.tsx` but missing from the skill:** an agent would never reach for it. The drift test fails. Pinned in Task 2.
4. **A limit changed in code** (say `FLOW_LIMITS.maxMain` 6 to 7) while the skill still says 6: agents write figures the build rejects, or avoid ones it allows. The drift test fails. Pinned in Task 2.
5. **A hex colour on the same line as an anchor link:** a line-level filter would hide it. C38 matches per occurrence (`grep -o`), so it is still caught. Pinned by the Task 1 probe.

---

### Task 1: Verify check C38

**Files:**
- Modify: `scripts/verify-simplification.sh` (add C38 after C37, before the summary `echo ""`)

**Interfaces:**
- Produces: `c38` shell function (prints one line per offending occurrence, `file:line:match`); `count C38 "no literal colours or px sizes in posts" 0 c38`.

**What C38 matches:**
- A **colour literal** is `#` + 3, 4, 6 or 8 hex digits (`\b` after) directly after `"`, `'`, `=`, or `:` plus optional spaces. That is an attribute value or a CSS declaration (`fill="#fff"`, `color: #087068`). An occurrence starting `href="#` or `href='#` is an anchor and is dropped. Prose (`PR #123`) and inline code (`` `#fff` ``) are left alone because neither has one of those prefixes.
- A **pixel size** is `text-\[[0-9.]+px\]`.
- **Where:** `app/blogs/posts/*.mdx` with fenced code removed (awk toggles on a line starting with optional spaces then ` ``` ` or `~~~`, and resets per file with `FNR==1`); `components/blog/**/*.{ts,tsx}` and `lib/blog/**/*.ts` as is, minus `*.test.ts` (tests may spell a colour to assert it absent).
- Use `grep -oE` so each occurrence is its own line. Then `grep -vE "href=[\"']#"` drops anchors without hiding a colour elsewhere on the same line.

- [ ] **Step 1: Write the probe files (the failing test)**

`components/blog/__c38_probe.tsx`:
```tsx
export const a = <svg><path fill="#fff" className="text-[13px]" /></svg>;
```
`app/blogs/posts/__c38_probe.mdx`:
````mdx
See [the top](#bad), <a href="#add">here</a>, PR #123, and `#fff` inline.
<svg><rect stroke='#22c7ad' /></svg> and [a link](#face) on one line.

```css
.x { color: #087068; }
```
````

- [ ] **Step 2: Run the script and see that nothing checks the probes yet**

Run: `bash scripts/verify-simplification.sh | grep C38`
Expected: no output, and the rest still passes (C01 does not see `.mdx`). That is the red.

- [ ] **Step 3: Add `c38` and its `count` line to `scripts/verify-simplification.sh`**

Comment above it, in the file's style: what it checks, why fences, inline code and anchors are exempt, and that `lib/blog/posts.test.ts` owns the other post rules.

- [ ] **Step 4: Run it with the probes (exactly 3), delete the probes, run it again (PASS)**

The 3 are `fill="#fff"`, `text-[13px]` and `stroke='#22c7ad'`, which is caught even though its line has an anchor. Nothing comes from `(#bad`, `href="#add"`, `(#face`, `PR #123`, the inline `` `#fff` `` or the fence. Any other count means the pattern is wrong. Fix it, do not adjust the number.

Run: `bash scripts/verify-simplification.sh | grep C38`, then `rm components/blog/__c38_probe.tsx app/blogs/posts/__c38_probe.mdx`, then `bash scripts/verify-simplification.sh`
Expected: `FAIL ... got 3`, then `PASS  C38 ...` and "All checks pass."

- [ ] **Step 5: Commit**

```bash
git add scripts/verify-simplification.sh
git commit -m "Verify C38: no literal colours or px sizes in posts and the blog kit"
```

### Task 2: The `blog-kit` skill and its drift test

**Files:**
- Create: `.claude/skills/blog-kit/SKILL.md`
- Test: `lib/blog/skill.test.ts`

**Interfaces:**
- Consumes: `FLOW_LIMITS` (`lib/blog/figures/flow.ts`), `SEQ_LIMITS` (`sequence.ts`), `GRID_LIMITS` (`grid.ts`), `BARS_LIMITS` (`bars.ts`); the import lines of `components/common/mdx.tsx` from `@/components/blog/figures/*` and `@/components/blog/media/*`.
- Produces: the skill file, read by agents and by this test only.

- [ ] **Step 1: Write the failing test `lib/blog/skill.test.ts`**

Read `SKILL.md` and `components/common/mdx.tsx` as text (as `posts.test.ts` reads posts).
- `it("is the blog-kit skill")`: frontmatter has `name: blog-kit` and a `description:` starting `Use when`.
- `it("names every kit component registered for MDX")`: collect names from each `import X(, { A, B })? from "@/components/blog/(figures|media)/..."` line in `mdx.tsx`. Expect the list to equal `["Figure","Flow","Lane","Step","Sequence","Message","Work","Grid","Bars","Bar","Still","Loop","Demo"]` (sorted both sides), so a broken regex cannot pass silently. Then, for each name, expect the skill to contain `` `<${name}` ``.
- `it("states the limits the build enforces")`: expect the skill to contain each of these exact table rows:
  ```ts
  `| Flow main steps | ${FLOW_LIMITS.minMainNoFork} to ${FLOW_LIMITS.maxMain} (with a fork, at least 1 before it) |`
  `| Flow lanes in the one fork | ${FLOW_LIMITS.minLanes} to ${FLOW_LIMITS.maxLanes}, ${FLOW_LIMITS.minLaneSteps} to ${FLOW_LIMITS.maxLaneSteps} steps each |`
  `| Flow copies | ${FLOW_LIMITS.minCopies} to ${FLOW_LIMITS.maxCopies} |`
  `| Longest word in a Flow | ${FLOW_LIMITS.maxWord} characters |`
  `| Sequence actors | ${SEQ_LIMITS.minActors} to ${SEQ_LIMITS.maxActors}, names up to ${SEQ_LIMITS.maxActorName} characters |`
  `| Sequence messages and Work steps | up to ${SEQ_LIMITS.maxItems} |`
  `| Grid squares | 1 to ${GRID_LIMITS.maxTotal} |`
  `| Bars | ${BARS_LIMITS.min} to ${BARS_LIMITS.max}, unit up to ${BARS_LIMITS.maxUnit} characters |`
  ```
  (With a fork, `parseFlow` needs only one step before it, and the total stays at most 6.)
- `it("has no em-dashes")`: `expect(skill).not.toContain("\u2014")`.

- [ ] **Step 2: Run it and see it fail**

Run: `npx vitest run lib/blog/skill.test.ts`
Expected: FAIL, `ENOENT` on `SKILL.md`.

- [ ] **Step 3: Write `.claude/skills/blog-kit/SKILL.md`**

Short and decisive (aim under about 200 lines); link to `docs/design-system.md` "Blog posts" for the full detail rather than repeating it. Sections, in this order:

1. **Frontmatter.** `name: blog-kit`. Description, for example: "Use when writing, editing or reviewing a blog post under app/blogs/posts, adding a figure, picture, video, code block, note or table to one, or auditing a post for passages that should be a figure."
2. **Start here.** The post is MDX in `app/blogs/posts/<slug>.mdx`. Frontmatter: `title`, `publishedAt` (YYYY-MM-DD), `tags`, `summary`, `image` (schema only, not shown). The slug is the file name and decides the thumbnail glyph, so renaming a post changes its thumbnail and `/og` card. No drawing is needed. `/dev/blog-kit` (dev only) shows every piece.
3. **Which piece for which idea.** A table with three columns: the idea, the piece, and when not to use it.
   - Ordered steps, a pipeline, one decision that forks: `<Flow>` with `<Step>`, `<Lane>`.
   - Two to four parties exchanging requests in order: `<Sequence>` with `<Message>`, `<Work>`.
   - A share of a whole, "12 of 48": `<Grid>`.
   - Comparing 2 to 8 numbers: `<Bars>` with `<Bar>`.
   - Anything else that must be drawn: hand-drawn SVG in `<Figure>`, painted with `currentColor` and `var(--signal)`, never hex.
   - A screenshot or GIF: `<Still>`. A short silent loop: `<Loop>`. A longer demo with controls: `<Demo>`.
   - Behaviour before and after, in words: a before/after table. Dates: a timeline table.
   - Code: a fence with `title="..." href="..."`. A program's output: an `output` fence. An aside: a footnote `[^1]`.
   - Not a figure: an unordered list of a few items, a single number (`<strong>` in the sentence), anything one sentence already makes clear.
   One MDX example per kind, copied from `docs/design-system.md` "Blog posts".
4. **Captions and alt.** The caption states the takeaway, not the picture. It is required, a sentence ending in a full stop, and never repeats the alt or starts with "Figure". CSS numbers it. Alt describes what is in the picture. `title` on drawn figures is the SVG's accessible name. Show Shashwat new captions before shipping.
5. **Limits the build enforces.** The table from Task 2 Step 1, verbatim, plus: one `accent` per figure; values are plain numbers (`1840`, not `1,840`); bad input fails `npm run build` with a message naming the figure. Paths and URLs are the usual words over 22 characters in a Flow: shorten them or move them into a `note`.
6. **Paint.** Automatic. The author picks only the one `accent` and Flow's `fails`. Red means only "what went wrong". No second accent, no hex, no `text-[Npx]` (C38), no Doto in a post, no `style` or `className` on kit parts.
7. **Audit a post: find the passages that need a figure.** Read the whole post first. Mark candidates by these signals: a `text` fence or ASCII drawing; prose that walks through steps ("first", "then", arrows, numbered paragraphs); a table of steps; two parties trading requests; numbers compared across rows; "X of Y". For each candidate, name the kind and draft the MDX and the caption. Keep a candidate only when the figure says something the paragraph does not make easy, and keep one figure per idea. Report a table (passage by its first words, kind, why, draft MDX, draft caption) and change nothing in the post until Shashwat picks. If he declines one, leave it out without arguing (the Part 3 drawing-faces Flow).
8. **Failure modes.** Short list, one line each: `{...}` props (stripped; use string attributes); `<Image>` or Markdown images (use `Still`); `text` fences for diagrams; captions equal to alt; commas in values; long words in Flow; two accents; restyling Sequence or Flow (ask first); a GIF converted to WebP; styling through bare `.prose` (use `.post-prose`); em-dashes in copy.
9. **Verify.** `npm test` (`lib/blog/posts.test.ts` keeps every post on the kit; the figure tests; this skill's own `skill.test.ts`), `bash scripts/verify-simplification.sh` (C38), `npm run build` (figures parse at build). Then ask Shashwat to look at the post. Do not drive a browser unless he asks.

- [ ] **Step 4: Run the test and see it pass**

Run: `npx vitest run lib/blog/skill.test.ts`
Expected: PASS, 4 tests.

- [ ] **Step 5: Commit**

```bash
git add .claude/skills/blog-kit/SKILL.md lib/blog/skill.test.ts
git commit -m "Add the blog-kit skill, kept in step with the kit by a test"
```

### Task 3: A dry run of the skill (recommended, about one subagent)

No files change unless the run shows a gap in the skill.

- [ ] **Step 1: Dispatch one fresh subagent** with only this prompt: "Read `.claude/skills/blog-kit/SKILL.md`, then audit `app/blogs/posts/drawing-faces-with-code.mdx` as it says. Report only; change no file."
- [ ] **Step 2: Check the report.** It should name only kit pieces, use string attributes within the limits, give captions that state a takeaway, leave the paint-order list and the presentation table as they are, and change nothing. Where it goes wrong, fix the skill section that misled it. Rerun the Task 2 test, and commit ("blog-kit skill: <what the dry run showed>").

### Task 4: Wire it into the docs and hand off

**Files:**
- Modify: `CLAUDE.md` (the blog-kit bullet: replace "parts 3 and 4, moving the posts and a `blog-kit` skill, have no plan yet" with the Part 3 and Part 4 plan paths, and add one sentence: "Writing or auditing a post: the `blog-kit` skill (`.claude/skills/blog-kit/SKILL.md`), held to the code by `lib/blog/skill.test.ts`; verify check C38 keeps literal colours and px sizes out of posts.")
- Modify: `docs/design-system.md` "Blog posts" (the intro line names the skill; add a C38 line under the "Every post is on the kit" bullet)
- Modify: `docs/blog-kit-handoff.md` ("Start here": Part 4 done and how it was verified; next is the whole-branch review, then `superpowers:finishing-a-development-branch`)

- [ ] **Step 1: Make the three edits.**
- [ ] **Step 2: Run the gates once.** `npm test`, `npx tsc --noEmit`, `npm run lint`, `bash scripts/verify-simplification.sh`. Expected: all pass, lint shows the 16 old warnings and 0 errors. The skill changes no app code, so `npm run build` and the bundle checks wait for the pre-merge review.
- [ ] **Step 3: Commit**

```bash
git add CLAUDE.md docs/design-system.md docs/blog-kit-handoff.md
git commit -m "Point CLAUDE.md and the design system at the blog-kit skill; hand off Part 4"
```
