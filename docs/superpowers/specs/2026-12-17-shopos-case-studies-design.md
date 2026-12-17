# ShopOS case studies: design

Date: 2026-12-17. Status: content, structure, homepage copy, brand handling and CV changes approved by Shashwat; ready for an implementation plan.
Approved copy and layout, two files (open in a browser; screenshots resolve from `public/work/shopos/`):
- `docs/superpowers/reference/2026-12-17-shopos-case-studies.html`: **the layout.** The org page with its cards, and the Sloosh case study as the example of a case study page.
- `docs/superpowers/reference/2026-12-17-shopos-case-study-stories.html`: **the copy.** The full text of all five stories, their media and the "What I did, in short" lists. It's laid out as one long page, the version before the split; take the text from here and lay it out the way the first file shows.

## Why

A reviewer's feedback on the portfolio (paraphrased): the minimal layout is a good base, but the case studies say what each product does and which tech it used, not what Shashwat decided, what was hard, what he traded off, or what was his versus the team's. Show the product (screens, before and after) instead of describing it. Make the positioning deliberate.

`/work/shopos` today is three diary entries (`lib/diaryData.ts`), each a context paragraph plus 6 to 8 feature bullets. They read as product spec sheets, and the overview claims he built the products "end to end", which oversells.

## Goals

- Each product is described in two lines; the rest is what Shashwat did and why.
- Decisions are told as short human stories: the problem, what made it hard, what we did, his part, how he thinks about it.
- Honest credit: "we" for team calls, "I" for his own work. He was the frontend engineer and helped with design; he is not credited as the designer. Stories he owned end to end say so.
- Real product footage: before and after comparisons, demo videos, screenshots.
- A structure that every future company page can follow.

## Non-goals and anti-goals

- **No invented numbers.** No impact metrics he cannot back up. The "8 accounts" line is dropped for now along with every other impact line.
- No change to the content or layout of Dehidden's page or any other org in this pass. (Both changed later the same day: see "Restyle" below.)
- No change to job titles: ShopOS stays "Frontend Engineer". The site's "Design engineer" positioning stays as is.
- Not over-explained: plain words a developer reads straight and anyone else can look up.
- No em-dashes anywhere (repo rule).

## Structure

### `/work/shopos` (the org page)

1. Header and meta line, as today.
2. Intro, one paragraph (copy in the reference).
3. One block per product, in this order: **Sloosh, Spacelab, ShopOS app**. Each block has:
   - name, date, Live link
   - what it is, in one or two sentences
   - one demo: Sloosh shows its home walkthrough, the clip the homepage uses (Shashwat's call on 2026-12-17; the comparisons are only in the case study); Spacelab shows its two videos side by side; the ShopOS app has no media
   - **Case studies** ("Case study" when there is one): a row per case study, the whole row linking to its route: a small line drawing of its idea, the title, one short sentence. See "Restyle" below
   - **What he did**: "Frontend and design" and "Product" lists, each under its own grey label, with no heading above the two. Items that summarise a case study link to it ("Case study →"). The Nudges item links to `/blogs/building-a-nudge-service` ("How it works →"); that post is already live and stays employer-free.

### `/work/shopos/<slug>` (one page per case study)

Title, a meta line (product · date · kind of work · back link to ShopOS), the summary as the lede, then the story with its media, closing with a "How I think about it" line and a link to the next case study.

| Order | Slug | Product | Title |
|---|---|---|---|
| 1 | `sloosh` | Sloosh | Why we pulled Sloosh out of ShopOS |
| 2 | `spacelab` | Spacelab | Why we built Spacelab |
| 3 | `shared-workspaces` | ShopOS app | One subscription for many brands, on ShopOS Enterprise |
| 4 | `gallery-tiles` | ShopOS app | Getting the gallery's loading tiles the right shape |
| 5 | `frontend-tests` | ShopOS app | Frontend tests that run before anything reaches dev |

Section labels inside a story vary by story (What we saw, The problem, What made it hard, What we did, What I did, The tricky part, My part, Why it was worth it, How it turned out); use the ones in the reference copy. The rough "Illustration" boxes in the reference are placeholders for real illustrations later; ship them as simple two-column diagrams styled like the site or leave them out, builder's call, but keep their text.

## Content

The exact copy is in the reference HTML and is approved. Builder rules:
- Copy it verbatim, except: drop the mockup's notes, "● confirm" markers and placeholder labels.
- The org page row has its own short sentence (`line`); `summary` is the case study lede and the markdown text.
- Higgsfield is named once, in the Sloosh story, by his choice.

## Media

All videos are on Cloudinary (`https://res.cloudinary.com/nw0ikgyw/video/upload/v<version>/<name>.mp4`; Shashwat replaced the first ImageKit links on 2026-12-17). The versions are in `lib/caseStudies/media.ts`:

| File | Size, length | Used in |
|---|---|---|
| `shopos_space_trimmed` / `sloosh_spaces` | 1720x1080, 18s / 82s | Spaces slider (Sloosh case study) |
| `shopos_creative_studio` / `sloosh_creative_studio_short` | 1888x1080, 25s / 93s | Creative Studio slider (Sloosh case study) |
| `public/projects/sloosh-preview.mp4` (local) | 832x540, 21s | Sloosh demo (org page), shared with the homepage |
| `spacelab_execution`, `spacelab_walkthrough` | 1720x1080, 66s, 67s | Spacelab demos (org page and Spacelab case study) |

Screenshots, already copied: `public/work/shopos/home-shopos.jpg` (before) and `home-sloosh.jpg` (after), shown under **the same wipe handle as the videos** in the Sloosh story (his call on 2026-12-17, replacing side by side). Both files are cut to one shape (1446x889 and 1600x984) so the slider crops neither: ShopOS lost its right edge, Sloosh its empty top strip.

### The comparison slider (new component)

- Two videos stacked in one frame, ShopOS on the left, Sloosh on the right, each named with its logo over a progressive blur in its own top corner, no colour. He rejected a dark fade across the top, then in the corners, and picked this from three mockups. Names take their screen's ink and are wiped along with it; the blur shrinks to the name on hover, while dragging and on keyboard focus (his call, 2026-12-17). A vertical handle wipes between them.
- **Both loop at their full length, independently. No trimming and no syncing** (his call: viewers flip back and forth; it is not a frame-by-frame comparison).
- Muted, `playsInline`, play only while on screen, and load nothing until near the viewport (the Sloosh files are 11 to 12 MB). Under reduced motion, do not autoplay; show still frames.
- Accessible: the handle is a keyboard slider (arrow keys, a label, a value); pointer drag on mouse and touch.
- Rendered as a `<figure>` with a caption, so the reading rhythm spaces it like other media.
- Motion values come from `lib/motionVariants.ts` / CSS tokens, never literals.

## Spacing (checked against raphaelsalaja/raphaelsalaja)

That site sets all long-form spacing in one stylesheet, keyed on how elements follow each other (`p + p` 14px, heading to text 12px, text to `h3` 28px, `h2` 40px with a trailing rule, media 40px around and 16px after a heading), at 14/24 type in a 640px column. Our `.prose` block in `app/globals.css` already copies that rhythm (`paragraph` 14px, `after-heading` 12px, `mt-7` before `h3`, `article` 40px before `h2` with the same rule, media 32px) at 14/24 in a 704px column, and blog posts use it. The homepage uses its own `--s-*` grid on purpose.

The gap is that `CaseStudy.tsx`, the org page and `DiaryEntry` do not use `.prose`; they rebuild the spacing by hand with `space-y-*` utilities. **Decision (Claude's call): case study bodies render inside `.prose`**, so they share the blog's rhythm and any change to it reaches both. The org page keeps its own layout, using the same tokens. Media spacing stays at our 32px.

## Keeping the rest of the site in step

- `lib/workData.ts` (ShopOS), keep the role and dates; copy approved by Shashwat:
  - `description`: "Frontend engineer at ShopOS, where he built the UI for Sloosh, Spacelab and the ShopOS app, wired it to the backend, and took on the product work behind it."
  - `highlights` (the homepage Experience row shows the first three): "Sloosh: helped spin ShopOS's creative tools out into a simpler app for creators, opening on real work instead of a blank chat." / "Spacelab: a node canvas that replaced hand-built Space forms, checked before publishing, so anyone can build a Space." / "ShopOS: one subscription across an enterprise customer's brands, frontend tests on every merge, and nudges."
  - `summary` (the homepage Work row line) and `lib/marginNotes.ts` only if they now contradict; otherwise leave them.
- **Brands (decided):** Celio, Bear House and Holy Drip stay as plain fact in `data/agent-memory.md` and the CV, and are left out of the highlights and the ShopOS page. `lib/clients.ts` is unchanged.
- `lib/diaryData.ts`: the ShopOS feature-list entries are replaced by the new structure.
- `data/agent-memory.md`: per the repo rule, update the ShopOS section so Truffy tells the same story (why Sloosh was spun out, Spacelab's canvas and publish flow, payer and shared workspaces, gallery sizes, frontend tests, nudges).
- Markdown for agents: `/work/shopos` has a markdown rendition (`proxy.ts`, `app/work/[org]/markdown/route.ts`); update it, and give the case study routes one too, wired in `proxy.ts`.
- Sitemap and metadata for the new routes, using the existing patterns.
- `data/cv.md` (decided): change "built the brand workspace end to end" to match the page, which credits frontend and product work, not the whole product. Keep "8 enterprise accounts including Celio, Bear House and Holy Drip", and keep "designed and built in-app nudges end to end", which is true. Then run `npm run cv:pdf` in the same change.
- `public/.well-known/llms.txt`: drop the same "end to end" overclaim if it says it about ShopOS.

## Done means

`npm run lint`, `npm test`, `npm run build` and `scripts/verify-simplification.sh` pass. Shashwat checks the pages visually himself (no browser automation).

## Left to the builder

- How case study content is stored (MDX with frontmatter like the blog, or typed data rendered into `.prose`), as long as each summary lives in one place and the body renders inside `.prose`.
- Whether the route reuses `app/work/[org]/[project]` or gets its own.
- The slider's internals.

## Approaches considered

- **Page structure.** (A) rewrite the three product entries in place; (B) one long case study for the whole role; (C) a page per product. He picked A, and then, once the stories grew to five, split each story onto its own route with a summary card on the org page.
- **Sloosh before and after.** Trim the videos to matching clips, compare stills, or loop both at full length. He picked full-length loops in a wipe slider for the videos, and side-by-side stills for the two home screens.

## Restyle of the org page (2026-12-17, after he saw it built)

He found the bordered cards and the headings off: not minimal, not premium, not consistent with the site. Four things shared 14px semibold (the two section headings, the card title, every bold term), so nothing led.

- **Approaches** (mocked up in the visual companion): (A) text only with thin dividers; (B) a small line drawing beside each case study; (C) the product clip as the case study. He picked B, with every list item's text shown by default instead of B's expandable rows.
- **Type**: org name 30px and product name 24px, both regular weight; one grey 13px label per list; item titles in regular weight over muted text. No "What I did, in short" heading, no rules, no boxes.
- **Drawings**: `components/case-study/StudyDrawing.tsx`, one per slug, hairlines with one spearmint dot. A new case study needs one.
- **Scope**: first only ShopOS; then, the same day, every work page at his request ("they can have their own layout, but there should be some consistency"). Orgs, projects, case studies and the side projects that share the project layout now use four shared type styles, `work-title`, `work-name`, `work-label` and `work-item` (`docs/design-system.md`, "Work pages"), and the same gaps between sections.
- **Dehidden**: then, at his request, its five write-ups under Projects were removed because each retold a project page. All nine projects now show at once as a grid of the homepage's own project cards (`components/project/ProjectCard.tsx`, shared by both) in place of the list of four behind "Show all", and the intro no longer links to the removed write-ups. Its markdown version lists the projects with their highlights. Cope.Studio has no project pages, so its short log stays.
