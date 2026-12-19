---
name: blog-kit
description: Use when writing, editing or reviewing a blog post under app/blogs/posts, adding a figure, picture, video, code block, note or table to one, or auditing a post for passages that should be a figure.
---

# Blog kit

One house style for every post. The full reference is `docs/design-system.md`, "Blog posts"; the spec is `docs/superpowers/specs/2026-12-18-blog-kit-design.md`. This skill is the short version: what to reach for, the limits, and how to check.

## Start here

- A post is MDX at `app/blogs/posts/<slug>.mdx`. Frontmatter: `title`, `publishedAt` (`YYYY-MM-DD`), `tags`, `summary`, and `image` (fed only to the BlogPosting schema; nothing shows it).
- The slug is the file name, and it decides the thumbnail: the post's dot glyph on the `/blogs` list, at the top of the post and on its `/og` card. Nothing needs drawing. Renaming a post changes its glyph.
- `/dev/blog-kit` (dev only) renders every piece below through the real post pipeline.
- Prose is plain Markdown. Emphasis is `**bold**`, used sparingly. No em-dashes in any copy.

## Which piece for which idea

| The idea | The piece | Not when |
|---|---|---|
| Ordered steps, a pipeline, one decision that forks | `<Flow>` with `<Step>` and `<Lane>` | The order does not matter (use a list) |
| Two to four parties trading requests in order | `<Sequence>` with `<Message>` and `<Work>` | Only one party acts (use a Flow) |
| A share of a whole, "12 of 48" | `<Grid>` | The total is over 200, or the share is a failure (Grid's accent is spearmint, never red) |
| Comparing 2 to 8 numbers | `<Bars>` with `<Bar>` | One number (put it in the sentence) |
| Anything else that must be drawn | hand-drawn SVG inside `<Figure>` | One of the four kinds above fits |
| The kinds of nudge, each in its real place in an app (the nudge post only) | `<NudgePlayground>` | Anywhere else: it is one fixed demo, not a general piece |
| A screenshot or a GIF | `<Still>` | |
| A short silent loop | `<Loop>` | It needs sound or a scrubber (use Demo) |
| A longer demo with sound and controls | `<Demo>` | |
| Behaviour before and after, in words | a before/after table (Behaviour, Before, After) | |
| Things in date order | a timeline table (Date, Event) | |
| Code | a fence with `title="..."` and `href="..."` | |
| What a program printed | an `output` fence | |
| An aside | a footnote, `[^1]` | It is part of the argument (keep it in the text) |

Not a figure: a short unordered list, a single number (bold it in the sentence), or anything one sentence already makes clear. One figure per idea.

More steps than a Flow allows: group them into at most six named passes, or split the idea into two figures. A long list whose order is the content but has no flow to it (a paint order, a checklist) can stay a list.

### How each is written

A figure is a parent tag holding part tags with **string attributes only**. `next-mdx-remote` keeps `blockJS` on, so any `{...}` expression is stripped. Booleans are bare (`accent`, `dashed`).

```mdx
<Flow title="The assistant answers a question or sends an email" caption="One route decides. Only the email lane can cost me anything, so it carries every check.">
  <Step label="/api/chat" note="Every message hits one route." />
  <Lane label="a question">
    <Step label="Gemini" note="Answers from the memory file." />
  </Lane>
  <Lane label="an email">
    <Step label="validate" note="Each field, before it is accepted." fails="asks for that field again" />
    <Step label="send" note="Only after you confirm." accent />
  </Lane>
</Flow>

<Sequence title="..." caption="..." actors="Browser, Backend">
  <Message from="Browser" to="Backend" label="GET /nudges/active" />
  <Work on="Backend" label="read the account" note="plan, credits" />
  <Message from="Backend" to="Browser" label="the list" dashed />
</Sequence>

<Grid title="..." caption="..." total="48" highlight="12" label="sends" />

<Bars title="..." caption="..." unit="ms">
  <Bar label="Before" value="1840" />
  <Bar label="After" value="210" accent />
</Bars>

<Figure caption="...">hand-drawn SVG, painted with currentColor and var(--signal)</Figure>

<Still src="/blog/x.png" width="1200" height="800" alt="What is in the picture" caption="What it shows." />
<Loop src="/blog/x.mp4" poster="/blog/x.webp" width="1280" height="720" caption="..." />
<Demo src="/blog/x.mp4" poster="/blog/x.webp" width="1280" height="720" caption="..." />
```

- **Flow:** steps go down a numbered rail. Each step is a mono `label` over a sans `note`. `copies="a, b"` draws chips for parallel copies, and `fails="..."` adds a red note for what happens when the step fails. One fork of `<Lane>`s is allowed. Lanes end if nothing follows them, and join if a main step comes after.
- **Sequence:** `actors` lists the parties in order. A `<Message>` goes `from` one actor `to` another (`dashed` for maybe or async), and a `<Work>` is a step `on` one actor. Both take an optional `note`.
- **Grid:** the first `highlight` squares of `total` take the accent.
- **Hand-drawn `<Figure>`:** only when no kind fits. Give the `<svg>` `role="img"` and an `aria-label` (that is its accessible name; `Figure` takes no `title`). Paint with `currentColor`, `var(--signal)` for the one accent and `var(--destructive)` only for what went wrong. Keep words out of it where you can: a kit figure keeps its text readable at phone width, a hand drawing scales its text down with it.
- **NudgePlayground:** `<NudgePlayground caption="..." />`, nothing else. A plain pretend app window that shows one nudge at a time at its real place (top banner, toast, floating card, centre dialog, badge, gate) as a slideshow while in view, and one slim row under it (what each kind does, and a six-step timeline the reader taps to stop the slideshow and pick a kind) for the reader to step through them and turn them down. Its app, copy and motion are fixed in `components/blog/figures/nudge/Playground.tsx`; the post writes only the caption. It is the kit's one interactive figure: use it once, in the nudge post, and do not grow it into a general demo frame.
- **Media:** a GIF stays a GIF (`Still` serves it unoptimized; never convert it to WebP). `chip="loop · 6s"` overrides the frame's chip.

### Code

````md
```ts title="lib/dismiss.ts" href="https://github.com/me/repo/blob/main/lib/dismiss.ts#L1-L4"
export function dismiss() {}
```
````

Both are optional: add `title` when the code is a real file (or an excerpt of one), and `href` when that file is public. The head names the file from `title`, or else the language. `href` (http or https) links the title. Values may be bare or quoted. A fence marked `output` is shown as output, not highlighted. A fence with no language is shown as plain text, the same as `text`. Never use either for a diagram or a drawing: that is what figures are for. A plain list that reads as code (a paint order) may stay one.

### Notes and tables

- Footnotes (`[^1]` plus `[^1]: text`) sit in the right margin from 1280px and become endnotes below that. Keep them short: they are plain sans text, not the homepage's handwritten `MarginNote`.
- Tables: before/after and timeline are the two shapes for those ideas. A small table of other data that reads well may stay a table; turn it into `Bars` only when the comparison is the point. Mono heads, hairline rows, no zebra. To mark the winner, bold that one cell (`| femme | **70%** |`): a bold cell shows in spearmint. One per table, and only when the table exists to show that number.

## Captions and alt

- Every figure and every medium has a `caption` (the build fails without one). It states the **takeaway**, not the picture: "Nothing is sent until you have seen this preview.", not "The preview screen." Write it as a sentence ending in a full stop.
- CSS numbers captions ("FIGURE 2", "IMAGE 1"). Never write "Figure 1:" yourself.
- `alt` on a `Still` says what is in the picture. It is required and must differ from the caption (`lib/blog/posts.test.ts`).
- `title` on a drawn figure is its accessible name: a plain statement of what it shows.
- Draft captions and new figures, then show Shashwat before they ship.

## Limits the build enforces

| Limit | Value |
|---|---|
| Flow main steps | 2 to 6 (with a fork, at least 1 before it) |
| Flow lanes in the one fork | 2 to 3, 1 to 5 steps each |
| Flow copies | 2 to 4 |
| Longest word in a Flow | 22 characters |
| Sequence actors | 2 to 4, names up to 16 characters |
| Sequence messages and Work steps | up to 14 |
| Grid squares | 1 to 200 |
| Bars | 2 to 8, unit up to 12 characters |

Also: at most one `accent` per figure; a lane cannot fork again (split it into two figures); values are plain numbers (`1840`, not `1,840`); every message and work step names a listed actor. Bad input fails `npm run build` with a message naming the figure, so read the message rather than guessing. In a Flow, paths and URLs are the usual words over 22 characters: shorten them (`/api/chat`, not the full file path) or move them into a `note`.

## Paint

Paint is automatic: ink lines and text, boxes on the card, one accent in spearmint (`--signal`). The author picks only which part is the `accent` (the one idea worth looking at) and what `fails`. Red means "what went wrong" and nothing else. Code is the one exception: its syntax colours (spearmint keywords, terracotta strings, blue numbers, plum properties) and its Fira Code face come from the stylesheet, so a fence needs nothing but its language. Never add a second accent colour, a hex value or a `text-[Npx]` size (verify check C38), Doto type, or a `style` or `className` on a kit part. The look of Sequence and Flow is settled: do not restyle them unless Shashwat asks.

## Audit a post: find the passages that need a figure

1. Read the whole post first.
2. Mark the candidates. Look for:
   - a `text` fence or an ASCII drawing;
   - prose that walks through steps ("first", "then", arrows, numbered paragraphs);
   - a table whose rows are steps;
   - two parties trading requests;
   - numbers compared across rows or sentences;
   - "X of Y".
3. For each candidate, name the kind from the table above, draft its MDX within the limits, and draft its caption.
4. Keep a candidate only when the figure says something the paragraph does not make easy. Lists and tables that already read well stay as they are.
5. Note, apart from the candidates, anything already in the post that breaks this skill: a caption that describes the picture, a bare `<Image>`, a diagram in a fence.
6. Report a table, most useful first: the passage (by its first words), the kind, why, whether it needs a new asset (a screenshot, a clip), the draft MDX and the draft caption. **Change nothing in the post** until Shashwat picks. If he declines one, drop it.

## Failure modes

- `{...}` props or JS expressions in MDX: stripped silently. Use string attributes.
- `<Image>` or a Markdown image `![]()`: use `<Still>`.
- A `text` fence for a diagram: use a figure.
- A caption that repeats the alt, describes the picture, or starts with "Figure".
- Commas or units inside `value` (`"1,840"`, `"210ms"`): put the unit on `unit`.
- A long path as a Flow label: the build rejects any word over 22 characters.
- Two `accent` parts, or the accent on something that is not the point.
- Styling a post through bare `.prose` (the case studies share it): kit rules sit under `.post-prose`.
- A GIF converted to WebP: it stops moving.
- Em-dashes anywhere in the copy.

## Verify

- `npm test`: `lib/blog/posts.test.ts` keeps every post on the kit (no bare `<Image>`, no `text` fences, every `Still` captioned in its own words); the figure tests in `lib/blog/figures/`; `lib/blog/skill.test.ts` keeps this file in step with the code.
- `bash scripts/verify-simplification.sh`: C38 fails on a literal colour or `text-[Npx]` in a post (outside code), `components/blog` or `lib/blog`.
- `npm run build`: figures are parsed at build, so bad input fails here.
- Then ask Shashwat to look at the post. Do not drive a browser to check it unless he asks.

If you add a piece to the kit or change a limit, update this file in the same change: `skill.test.ts` fails until you do.
