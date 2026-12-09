# Org page, trimmed in place

Date: 2026-12-09. Branch: `home-cleanup`. A small change.

## Why

Shashwat finds `/work/<org>` cluttered, ShopOS most of all. A `better-interface` review (with `better-layout`, `better-ui`, `better-typography`) found the cause: every product is introduced twice (the "Key contributions" index, then the entry), five different small-label styles (boxed tags, link chips, dot-face labels, the `01 / 03` line, the bordered Impact box), about 21 labelled stack pills, headings that grow downward (`h2` "What I built" at `text-xl` over `h3` entries at `text-2xl`), and one blocker: the external-link icon next to the `h1` has no accessible name.

## Approaches

Shown as mockups in the visual companion on 2026-12-09 (git-ignored `.superpowers/brainstorm/`):

- **A. Trim in place.** Same structure, repeats deleted. **Picked by Shashwat.**
- **B. Like the project pages.** No index, each product a one-heading section with bullets and a "Built with" row.
- **C. One page per product.** Not mocked; more routes, the story split across clicks.

For the product index, four variants of A were shown: three tiles, app icons, a "how they fit" diagram, and **the products linked in the intro sentence. Picked by Shashwat (variant 4).**

## Design

`app/work/[org]/page.tsx` and `components/common/DiaryEntry.tsx`, all orgs.

1. **Header.** Org logo (40px) and `h1` on one row. The icon-only external link beside the `h1` is deleted (the Site link in the meta line replaces it, which also clears the unnamed-link blocker). Then the intro (`org.description`), then **one meta line** in `text-sm text-muted-foreground`, separated by `·`: role, employment and work mode in words ("Full-time, onsite"), the period, the tenure, then Site / App / X as underlined links with `ArrowUpRight` (the case-study meta line's link style). No boxed tags, no link chips.
2. **Products in the intro.** Each diary entry gets a `mention`: the exact phrase in its org's `description` that names it. The page renders the description with each mention as an anchor link (`#<entry.id>`) led by a 16px product mark, underlined like other links. The "Key contributions" index is deleted. Orgs without a diary keep their highlights list, restyled as plain text (no bordered card).
3. **Entries** under no wrapping heading ("What I built" and "3 featured" deleted); each entry title becomes the `h2` (`text-2xl`, mark 32px beside it), separated by a hairline and space. Then the summary, then one meta line: date, Live link, and the stack as icons only (tooltips) on the right. No `01 / 03` counter.
4. **Body** unchanged in shape: context paragraph, then the feature `dl` (term column kept) with the "What it does" label deleted. **Impact** becomes a paragraph led by `<strong>Impact.</strong>`, no `Callout` box. Media grid unchanged.
5. **Projects grid** (Dehidden) unchanged.

## Copy

Dehidden's `description` in `lib/workData.ts` is rewritten to name its five entries (Shashwat approved the direction; wording to confirm in review):

> Four years building AI and Web3 products at Dehidden: the PlayAI product line, NFT launches with Coinbase × Polygon, Polygon Copilot, NFT Wrapped 2022 and Dehidden Quest at Web3Conf.

ShopOS's description already names its three. Cope Studio has one entry, so it needs no mention. `data/agent-memory.md` is checked for the Dehidden line in the same change.

## Calls made by Claude (correct if wrong)

- A vitest data test fails if an org with more than one diary entry has an entry whose `mention` is missing or not found in its `description`.
- `OrgChips.tsx`'s `EmploymentTag`, `WorkModeTag` and `OrgLinkChip` are deleted if nothing else uses them; `Callout` stays only if something else still uses it.
- Stack icons in the entry meta line use `StackIcon` with `showLabel={false} showTooltip`, as the project cards do.
- Gates: `npm run build`, `npm test`, `npm run lint`, `scripts/verify-simplification.sh`, both bundle checks. No browser check; Shashwat looks on `npm run dev`.
