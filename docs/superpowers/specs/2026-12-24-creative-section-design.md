# Creative section and the Good Kid film page

Status: approved by Shashwat on 2026-12-24 and built on `feat/creative`. Two changes since: Brush it, Throw it and Start over share one bar at the painting's foot, and the film is pinned on the homepage's first screen, under the lede.

Mockup (approved look, "film colours"): `.superpowers/brainstorm/31418-1798099253/content/film-page-v47.html` in the main checkout. It is git-ignored. The words and the layout there are the source for this page.

## Why

Shashwat directed a 12 minute animated short, *good kid, m.A.A.d city*. The portfolio has nowhere to show work like this. The page is about the creative vision, not about generating things with AI: we are people holding a paintbrush, life is the canvas, and the colour is our choice.

## Goals

- `/creative`: a page that lists his creative work. One film today, one entry per film later.
- `/creative/good-kid`: the film page, a 3 to 4 minute read, true to the mockup.
- A second film needs its own words and pictures, not new plumbing.

## Not goals

- No CMS, filters, comments or view counts.
- No change to the dock. On the homepage, only the pinned film.
- The film's own music is not hosted on the site. The film plays from YouTube.

## What would make it fail

- It reads like a report, retells the plot, or explains every feeling. Leave room for the reader.
- It looks like a normal blog post with a video on top.
- It says the same thought twice.
- It slows the rest of the site down.

## Ways to build it

1. **A page of its own, made from small reusable parts (picked).** Keeps the black and yellow bands, the song row and the big pictures. More to build than a post.
2. **A post on the blog kit.** Quickest, but the kit is one narrow column, so the look he picked would be lost, and YouTube video is not in the kit.
3. **The mockup's HTML dropped in as it is.** Fast, but it ignores the site's dark theme, fonts, image loading and checks.

## The film page, in order

1. Black opening: title, "Who do you let sit beside you?" in yellow (only here), one line, the video (a poster until it is clicked).
2. Why this album: a quick look at the album and the thought behind it, then our own spin, with four neighbourhood stills.
3. Two hands on one shoulder: Eli, then the "Both sound like love" line, which leads into Ro opposite Curt and Dez. The section ends on them.
4. Why these songs: the sound strip, then nine cards in a row that scrolls sideways. On the strip (and its key) each song has its own soft colour in the film's palette (sunset, olive, night blue, yellow at the end; no neon), washed out where it is muffled, grey where there is no song. On the cards the same colour appears only as a brushstroke under the feeling (Honesty, Joy and so on). "When to turn it down" stays grey (Shashwat's call).
5. When to turn it down: four blocks, each with a small drawing of the sound.
6. Yellow band: what yellow means, and that Eli and Ro both want out and to make something good of their lives, with Ro's agency drawing beside it.
7. Why the colour comes and goes: the film as one strip, then six stills.
8. Showing less: the sketch and the final frame.
9. How it got made: a short paragraph, four numbers, the first look against the final one.
10. Grey close you can paint on: the paintbrush line, said once and about life, not AI. The section starts in the film's grey with one yellow stroke. The visitor picks a colour, or mixes their own, and either brushes it on or throws the whole bucket. The fan film note sits under it.

## The Creative page

A title, one line, and one large card per film (picture, title, line, date) on the film's own colour.

## How it is built

- **Content**: one typed record per entry in `lib/creative/`. The Creative page, the sitemap and the markdown version read the same records.
- **Parts**: `components/creative/`. Only four need JavaScript in the browser: the video, the song row, the first look slider, and the painting.
- **Video**: a poster image until clicked (the live YouTube thumbnail with all four characters, from `good-kid-film/creative/youtube-thumbnail.png`, not the two-boys one), then `youtube-nocookie.com` with `referrerpolicy="strict-origin-when-cross-origin"` (without it YouTube shows error 153). Nothing loads from YouTube before the click. The play button sits in the top right corner, never over a face. A plain link to YouTube stays for visitors without JavaScript.
- **Song row**: a native sideways scroll, so touch, trackpad and keyboard work without JavaScript. The arrows and the numbers under the strip are extras. The strip's 240 bar heights are saved numbers, measured once from the film's sound.
- **Slider**: reuse `CompareFrame` and make its product logo optional. Do not write a second slider.
- **Painting**: one canvas behind the text, six colours as radio buttons drawn as ink-line paint buckets, a seventh bucket that opens the browser's own colour picker, a brush cursor in the chosen colour, and "Start over". Two ways to paint: "Brush it", and "Throw it", where the bucket follows the pointer, tilts as it swings, and on release throws a splat in that direction and at that speed, with streaks and drips. Letting go without a swing pours it on the spot. Dragging a bucket out of the row picks it up straight away. The words are ink and the six colours are light enough to read them on. When a visitor paints with a dark colour of their own, the words get a thin outline in the canvas grey. On touch, a sideways stroke paints and an up or down swipe still scrolls (`touch-action: pan-y`). Each hair of the brush is one unbroken path, or the paint looks stitched. Strokes are kept as points so a resize redraws them. Picking a colour makes its bucket jump and a small crown of paint splash up and fall back inside it. The splash never marks the canvas: only the visitor's own strokes and throws do (Shashwat's call). Under reduced motion there is no splash, and a throw lands at once. Nothing is saved or sent. Load the code only when the section is near.
- **Pictures**: WebP in `public/creative/good-kid/`, through `next/image`, lazy below the first screen.
- **Type**: the site's roles for all small text. The film's large title, large headings and statement lines are bigger than any role today, so they become three sizes used only under `/creative`, written down in `docs/design-system.md`.
- **Section titles**: each has one hand-painted yellow brushstroke under it (ink on the yellow band), a small SVG mask, only under `/creative`. It is decoration, so it is hidden from screen readers.
- **Colour**: the film's black, yellow and grey are fixed values in the creative styles, the same in both themes. Everything else uses the site's tokens, so dark mode works.
- **Links**: "Creative" joins the footer's Site column and the command menu. The dock stays as it is until there is a second film.
- **Around it**: sitemap, share image (the poster), video details for search engines, a markdown version for agents (`proxy.ts`), `llms.txt`, and `data/agent-memory.md`.

## Rules that apply

- No em-dashes, no lyrics, no claims that are not in the film's log.
- The fan film note stays: invented people and story, music by Kendrick Lamar, not made or approved by him.
- Reduced motion: no smooth scrolling and no transitions.
- Every picture has alt text. The song row and the slider work from the keyboard. Painting needs a pointer, so nothing on the page depends on it.

## Done when

- `npm test`, `tsc`, `npm run lint`, `scripts/verify-simplification.sh` and `npm run build` pass.
- Both pages are checked in light and dark, at 375, 768, 1280 and 1920 wide, with no sideways page scroll.
- The video plays, and nothing is requested from YouTube before the click.
- The homepage's first load is not bigger than before.

## Calls made for him, easy to change

- The address is `/creative/good-kid`.
- "Creative" is in the footer, not the dock.
- The page says "3 min read".

## Changed while building (2026-12-24)

- The songs are shown one at a time, moved through by dragging across the film's sound. The card row, arrows, numbers and legend are gone.
- The homepage pin is one line under the lede, with no labels; what is pinned is in `lib/pins.ts`.
- Link previews are the film's thumbnail, drawn by `npm run og:films`.
