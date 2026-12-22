# One type hierarchy for the whole site

Status: approved by Shashwat and built on 2026-12-22. Picked by him on 2026-12-22 from three options in the visual companion: **B, body 15px**.

## Why

He called the type "cluttered" and wants to know what goes where. Today one kind of text changes from page to page: page titles are 30px regular on some pages and small and bold on others, section titles come in three styles, and 12, 13, 14, 15 and 17px sit too close to tell apart.

## The eight roles

| Role | Class | Used for | Font, weight | Desktop | Phone | Line height |
|---|---|---|---|---|---|---|
| Page title | `type-page` | The one title of a page | DM Sans 400, -0.02em | 34 | 28 | 1.12 |
| Section title | `type-section` | Work, Gear, a post's h2 | Instrument Serif 400, -0.01em | 24 | 21 | 1.2 |
| Big number | `type-number` | 1M+, 12+, 5+, results | DM Sans 500, -0.02em | 34 | 27 | 1 |
| Subtitle | `type-lead` | The homepage statement | DM Sans 400 | 18 | 16 | 1.5 |
| Item title | `type-item` | A row, a book, a name, a post's h3 | DM Sans 500 | 16 | 16 | 1.4 |
| Body | `type-body` | Sentences, posts and page intros included | DM Sans 400 | 15 | 15 | 1.6 |
| Small text | `type-small` | Links, nav, captions, list labels, unit words | DM Sans 400 | 14 | 14 | 1.45 |
| Details | `type-meta` | Dates, counts, timeline years, clock, figure labels | DM Mono 400, tabular | 12 | 12 | 1.45 |

Sizes are in rem. Grey or ink is a separate choice: a role never changes size or weight to look quieter.

## What changes on the pages

- **Page titles:** `/blogs`, `/books`, a book, `/coffee`, `/card`, `/cv`, `/swoopy` and its changelog join the work pages' regular style. `work-title` becomes `type-page`.
- **Posts:** body goes from 14 to 15px. An h2 becomes the serif section title and loses its line; an h3 becomes an item title.
- **Work pages:** titles of real sections become serif. The small grey label over a list stays small and grey, as Small text.
- **Homepage:** stats go to DM Sans, timeline years to DM Mono.
- **Footer:** links are Small text in DM Sans, the copyright line is Details.
- `font-serif` is left only on section titles, through `type-section`, so check C03 allows none in a component.

## Kept as they are

- The wordmark, Vice Hunt, the souvenir card, the CV's PDF, code blocks and text drawn inside figures.
- The project cards' own name sizes (28, 20 and 16px, smaller on phones): he approved those with the card heights. They stay in DM Sans.
- Small uppercase mono labels in tables, the chat and the command palette: Details, with tracking.
- Text inputs stay at 16px or more on phones, so iOS does not zoom.

## Approaches

1. **Named roles as shared classes (chosen).** Each role is one class carrying size, weight, line height and font. A page picks a role, never a size.
2. Change the size scale only. Less work, but pages could still pick any mix, which is how this happened.
3. Fix page by page with no shared classes. Quickest, and it drifts again.

## Done when

- Every h1, h2 and h3 outside the kept list uses a role class, held by a test.
- The old styles (`work-title`, `work-name`, `article-heading`, the mixed h1 styles) are gone, and the docs show this table.
- No sideways scroll at 320, 390 and 1280px, with the stats on one row at 390px.
- Tests, types, lint, build, the simplification gate and the bundle checks pass.
