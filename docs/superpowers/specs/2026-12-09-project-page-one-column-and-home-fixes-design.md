# Project page in one column, and the homepage must-fix items

Date: 2026-12-09. Branch: `home-cleanup`.

## Why

Shashwat finds the site cluttered and wants it simpler and more consistent. A `better-ui` review of the project pages and a `better-interface` review of the homepage (jakubkrehel skills) found that the clutter comes from repeated facts, several label and link styles, and two headings per section, and also turned up seven accessibility failures that block shipping.

## Approaches (project page)

Shown as mockups in the visual companion on 2026-12-09:

- **A. Trimmed side column.** Closest to today; keeps the 200px gutter with Stack and Links. Text column stays about 515px.
- **B. One column.** No gutter. Every fact in one meta line under the title, text at the full reading width, the stack as a closing row. **Picked by Shashwat.**
- **C. Facts row.** One column, with a labelled four-up facts row under the image. More scannable than B, one more band.

## Design: project pages (layout B)

Applies to both `app/work/[org]/[project]/page.tsx` and `app/project/[slug]/page.tsx`, through one shared component so they cannot drift again.

1. Back link: arrow plus the parent's name only ("Dehidden", "Projects").
2. Title (`h1`), then the lede: the work project's `metric`, or the side project's `tagline`. Omitted when absent.
3. One meta line in `text-sm text-muted-foreground`: org logo and name linking to the org page (work) or the role (side project), the date or year, then the outbound links (Live, GitHub, OpenSea, Product Hunt, Download, ...) as underlined links with a Phosphor `ArrowUpRight`, separated by `·`.
4. `ProjectMedia`, with the demo control always visible as a small pill ("Watch demo", play icon) in the bottom-right corner; the dark overlay stays for hover and `focus-visible`. Content images get the inset outline `outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10`.
5. Sections at full reading width, **one heading each** (no dot-face kicker above it). Work: "Overview", "Highlights". Side project: the existing section labels as headings ("Overview", "The problem", "Constraints", "Architecture", "Tradeoffs", "Performance", "Lessons").
6. Side-project Results: plain stat pairs (value over caption) in a wrapping row, no bordered boxes.
7. Closing row: "Built with" in the dot face, then the stack icons with tooltips. For a work project with `isActive`, the `ActiveBadge` sits in the meta line.

Calls made by Claude (correct if wrong): the side column is removed entirely, not hidden on mobile; the heading names above; Results lose their boxes; the "Built at"/"When" labels are gone because the meta line carries them.

## Design: homepage must-fix items (no visual change)

From the homepage review, all `HIGH`:

1. `ChatBot.tsx`: accessible names on Close, Send and the message input.
2. `ChatBot.tsx`: focus moves into the input on open and back to the chat button on close; Escape closes; the input is not `disabled` while streaming (use `readOnly` and `aria-disabled`).
3. `ChatBot.tsx`: "Copy message" becomes visible on `focus-visible`.
4. `ChatBot.tsx`: panel width and height capped to the viewport (`min(360px, 100vw - 2rem)`, `min(520px, 100dvh - 6rem)`).
5. `globals.css` dock and `.btn-tactile`, `ui/button.tsx`: `outline: 2px solid transparent` instead of `outline: none`, so forced-colors mode keeps a focus indicator.
6. `globals.css` dock: touch devices of any width get the chevron drawer (`(hover: none)` added to the phone query).
7. `Currently.tsx`: the stack is grouped by labelled rows rather than by tint and a legend. (Visual; shown in the homepage mockup.)

## Homepage simplifications

Shown as a separate mockup (`home-cleanup.html`); Shashwat approved all of them on 2026-12-09:

1. Work rows: drop `EmploymentTag` and `WorkModeTag` from the homepage row (the org page keeps them); role in `text-muted-foreground`; hover underlines the org name instead of filling the row.
2. One list style: Work, Writing and Projects titles at `text-base font-medium` with the same hover underline; the "Recent" chip on Projects goes; internal links use `ArrowRight`, `ArrowUpRight` only for external links.
3. Hero: the lede ends at "...AI and Web3 teams."; the "Get in touch" button stays the one email action.
4. Currently: labelled rows per group (also must-fix item 7).
5. One dot-label size (`text-xs`) for meta labels, `.label-section` included.
6. `Section` label sits closer to its list (`mb-6` to `mb-3`).
7. The closing profile list drawn like the footer's (`gap-2`, icon `h-3.5 w-3.5 shrink-0 text-subtle`); the footer email hover goes `text-muted-foreground` to `text-foreground` like every other link.
8. The footer's two `border-t` dividers removed, spacing kept.

## Constraints

- CLAUDE.md conventions hold: no em-dashes, motion tokens only, Phosphor from `@phosphor-icons/react/ssr`, the type scale only (no `text-[Npx]`), `scripts/verify-simplification.sh` must pass.
- No facts about Shashwat change, so `data/agent-memory.md` needs no update. The markdown routes for project pages read data, not layout, and are unaffected.
- Checks: `npm run lint`, `npm test`, `npm run build`, `bash scripts/verify-simplification.sh`. No browser checks; Shashwat verifies visually.
