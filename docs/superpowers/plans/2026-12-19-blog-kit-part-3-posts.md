# Blog kit part 3: the posts onto the kit. Implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Move the last two posts onto the blog kit. The Truffy post's step table becomes a `Flow` with a fork. All five `<Image>`s in both posts become captioned `<Still>`s. A test keeps posts on the kit.

**Architecture:** Content edits in two MDX files, plus one specimen change so the new Flow is seen on `/dev/blog-kit` before it goes into a post. A small vitest suite reads `app/blogs/posts/*.mdx` as text and fails on anything the kit replaced. No component or CSS changes. The Flow fixes found on the dev server are a separate, optional task, waiting on Shashwat's answer.

**Tech Stack:** Next.js 16 MDX (`next-mdx-remote`, `blockJS` on), the kit's `Flow` / `Lane` / `Step` and `Still`, vitest.

**Spec:** `docs/superpowers/specs/2026-12-18-blog-kit-design.md` ("Plan shape", part 3) and `docs/superpowers/specs/2026-12-19-flow-steps-design.md` (lanes). Scope is in `docs/blog-kit-handoff.md`, "Part 3 scope".

## Global Constraints

- No em-dashes in any copy: captions, notes, lane labels, alt text.
- Every `Still` has `caption`, `alt`, `width`, `height`. Keep each image's current `alt`, `width` and `height` exactly.
- Flow limits (`FLOW_LIMITS` in `lib/blog/figures/flow.ts`): at most 6 main steps, 2 or 3 lanes, 1 to 5 steps a lane, no word over 22 characters. Bad input fails the build.
- Figure attributes are strings only (`blockJS` stays on). `accent` is a bare flag.
- New figures and captions are shown to Shashwat before they ship (Task 1 is that checkpoint).
- Drawing-faces post: keep the paint-order list and the presentation table as they are. No Flow for "Deciding and drawing are separate" unless Shashwat says yes.
- Work lean (memory `lean-plan-execution`): tasks back to back, one check run at the end, no per-task review.

## Review Focus

1. **A portrait-shaped Still (1200 x 1500) in a 640px column** draws about 800px tall. It was the same size as an `<Image>`, but the frame makes it more noticeable. Shashwat judges it in Task 1. If he wants it smaller, that is a `Still` change and outside this plan.
2. **The Truffy fork has uneven lanes (2 steps and 5).** Side by side, the short lane's end dot sits level with the long lane's, far below its last step (seen on the dev server, see "Open decisions"). Shashwat judges it on the specimen in Task 1.
3. **A caption that repeats the alt** reads twice to a screen reader (alt, then figcaption). The test in Task 4 fails when any caption equals its alt.
4. **A stray `<Image` or ```` ```text ```` fence in a future post** brings back the old look. Task 4's test fails on either.
5. **Phone width:** the stacked Truffy Flow has 7 lane steps under one main step. Its "after" label is not used (the fork ends), so check it reads top to bottom with no orphan rail. Shashwat judges it in Task 1 at 390px.

---

### Task 1: Show the Truffy Flow and the five captions (checkpoint)

**Files:**
- Modify: `lib/blog/specimen.ts` (the second `<Flow>`, lines 24 to 35)
- Modify: `lib/blog/figures/flow.test.ts` (the `truffy` fixture, so the test matches the shipped figure)

**Interfaces:**
- Produces: the final Truffy `<Flow>` markup (Task 2 pastes it into the post) and the five final captions (Tasks 2 and 3).

- [ ] **Step 1: Replace the specimen's Truffy Flow with the post's version**

```mdx
<Flow title="The assistant answers a question or sends an email" caption="One route decides. Only the email lane can cost me anything, so it carries every check.">
  <Step label="/api/chat" note="Every message hits one route, which decides what you are asking for." />
  <Lane label="a question">
    <Step label="Gemini" note="Answers from the site's memory file." />
    <Step label="stream" note="Tokens come back over Server-Sent Events." />
  </Lane>
  <Lane label="an email">
    <Step label="collect" note="Address, subject, message, one at a time." />
    <Step label="validate" note="Each field, before it is accepted." fails="asks for that field again" />
    <Step label="preview" note="Shows exactly what will be sent." />
    <Step label="rate check" note="Three an hour, per sender and per session." fails="says when to try again" />
    <Step label="send" note="NodeMailer, only after you confirm." accent />
  </Lane>
</Flow>
```

The accent is on `send` because it is where the spam risk lands. It could go on `rate check` instead: Shashwat picks.

- [ ] **Step 2: Update the `truffy` fixture in `flow.test.ts` to the same five email steps** and run `npx vitest run lib/blog/figures/flow.test.ts`. Expected: PASS. If a count assertion changes (`flowCount` gives "1 fork · 8 steps"), update the expected string to match.

- [ ] **Step 3: Show Shashwat** `/dev/blog-kit` at desktop width and at 390px, in light and dark, plus these captions as text:

| Post | Image | Draft caption |
|---|---|---|
| truffy | `project_truffy.jpg` | The assistant answers in a small panel on the site. |
| truffy | `project_truffy3.jpg` | Nothing is sent until you have seen this preview. |
| drawing-faces | `portrait-offcod8.webp` | One name, one face: offcod8 draws this every time. |
| drawing-faces | `picker-fabpot.webp` | The picker: one large portrait, eight variants to choose from. |
| drawing-faces | `crowd-shashwa7.webp` | The same crowd after the fixes. Hair, hats, glasses and masks all draw. |

Wait for his answers on the Flow (wording, accent) and the captions. Write his changes into this table before Task 2.

- [ ] **Step 4: Commit**

```bash
git add lib/blog/specimen.ts lib/blog/figures/flow.test.ts
git commit -m "Draw Truffy's whole email lane on the specimen, up to the send"
```

### Task 2: The Truffy post

**Files:**
- Modify: `app/blogs/posts/truffy-agent.mdx` (lines 13, 25 to 33, 37)

**Interfaces:**
- Consumes: the approved Flow and captions from Task 1.

- [ ] **Step 1: Line 13** becomes `<Still src="/projects/project_truffy.jpg" width="783" height="843" alt="The chat assistant answering a question in a small panel on the site" caption="..." />` with the approved caption.
- [ ] **Step 2: Replace the table (lines 27 to 33) with the approved `<Flow>`.** Change the lead-in "The steps run in this order:" to "In order:" or drop it. The paragraph above already says it all, so dropping it is the default.
- [ ] **Step 3: Line 37** becomes a `<Still>` the same way (`project_truffy3.jpg`, 1280 x 720).
- [ ] **Step 4: Check it renders.** Run `curl -s localhost:3001/blogs/truffy-agent | grep -c 'class="fig-shell"'`. Expected: `1`. Run `curl -s -o /dev/null -w '%{http_code}' localhost:3001/blogs/truffy-agent`. Expected: `200`. A bad Flow returns 500 with the figure named.
- [ ] **Step 5: Commit** `git commit -am "Put the Truffy post on the kit: its steps as a Flow, its screenshots as captioned stills"`

### Task 3: The drawing-faces post

**Files:**
- Modify: `app/blogs/posts/drawing-faces-with-code.mdx` (lines 68, 152, 173)

- [ ] **Step 1: Each of the three `<Image ... />` becomes `<Still ... caption="..." />`** with the same `src`, `width`, `height` and `alt`, and the approved caption.
- [ ] **Step 2: Check it renders.** Run `curl -s localhost:3001/blogs/drawing-faces-with-code | grep -o '<figcaption' | wc -l`. Expected: `3` (code heads are not figcaptions). Status 200.
- [ ] **Step 3: Commit** `git commit -am "Put the drawing-faces post on the kit: three captioned stills"`

### Task 4: Keep posts on the kit, then the full check

**Files:**
- Create: `lib/blog/posts.test.ts`
- Modify: `docs/blog-kit-handoff.md`, `docs/design-system.md` "Blog posts" (one line: posts use `Still`, never `<Image>`)

- [ ] **Step 1: Write the test.** It reads every `app/blogs/posts/*.mdx` with `readFileSync` and has three cases, one `it` per post:
  - `it("${post} draws no bare <Image>")`: `expect(src).not.toMatch(/<Image\b/)`
  - `it("${post} has no text diagram")`: `expect(src).not.toMatch(/^```text\b/m)`
  - `it("${post} captions differ from their alt")`: for every `<Still ... />` (regex on the tag), the `caption` value differs from the `alt` value, and neither is empty.
- [ ] **Step 2: Run it.** `npx vitest run lib/blog/posts.test.ts`. Expected: PASS (it would have failed before Tasks 2 and 3).
- [ ] **Step 3: Full checks.** None of these ran last session, so run them all: `npm test`, `npx tsc --noEmit`, `npm run lint` (0 errors, the 16 old warnings), `bash scripts/verify-simplification.sh`, `npm run build`, `bash scripts/check-vice-hunt-bundle.sh`, `bash scripts/check-starter-pack-bundle.sh`. Expected: all pass.
- [ ] **Step 4: Update the handoff** (Part 3 done, how it was verified, next step Part 4) and commit.

### Task 5 (optional, waits on Shashwat): Flow fixes from the dev server

Only if he says yes to either item under "Open decisions". All CSS, in the "Flow" sub-block of `app/globals.css` (lines 985 to about 1220):

- **Join box:** with lanes side by side and `data-fork="join"`, don't draw `.flow-carry` (the main rail between the fork and join bars), so the lanes' rails carry the line. Keep it when lanes are stacked.
- **Floating end dot:** place `.flow-end` right under each lane's last step, not at the foot of the tallest lane (`align-self: start` on the lane box or the dot, side by side only).

Add a CSS-text assertion to `flow.test.ts` for whichever changes, like the existing ones. Then show him the two specimen forks again.

## Open decisions for Shashwat

1. The Truffy Flow's wording and accent (`send` or `rate check`), and the five captions (Task 1).
2. Join box (Task 5): drop the main rail between the bars when lanes sit side by side?
3. Floating end dot (Task 5): put each lane's end dot under its own last step?
4. Drawing-faces Flow for "Deciding and drawing are separate": still unanswered. The default is no.
