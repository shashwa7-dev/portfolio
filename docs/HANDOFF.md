# Handoff

Updated 2026-12-09.

## Where things stand

### Latest: the dock is a bottom pill (built, branch `home-cleanup`, not pushed)

Spec `docs/superpowers/specs/2026-12-09-dock-bottom-pill-design.md`, plan `docs/superpowers/plans/2026-12-09-dock-bottom-pill.md` (all four tasks done, inline execution, one fresh reviewer at the end).

| Commit | What |
|---|---|
| `eb2b66b` | Verify check C30 (seen failing with 25 matches first); the notch's SVG layers, slanted `.dock-edge` fills and the 1280px left-edge dock deleted; `.dock` is the pill (radius 9999px, 1px edge + 3px outer ring + drop shadow as box-shadows, a transparent inset outline for forced colors), 28px round buttons, bar padding 4px, gap 2px, 14px separator; bottom `16px` / `20px` from 768px, plus the safe-area inset (`--dock-bottom`). |
| `f77b98a` | `--dock-btn` (28px, 32px on coarse pointers) shared by the bar and the chapter row; the chapter overlay placed on the pill (`.chapter-dock-row` padding derived from it); round chapter button; drawer ring 3px; the upright drawer for >=1280px touch deleted. |
| `9eb1ba4` | `.dock-blur` inside `.dock-wrap`: six masked backdrop blurs (`--dock-blur-max` / 32 .. / 1), band `--dock-blur-h` 88px, 96px from 768px, three layers on phones and touch, the fade only under reduced transparency or without `backdrop-filter`. |
| Task 4 | Footer `pb-24` at every width (the footer is global, so every route ends clear of the pill); CLAUDE.md Navbar paragraph rewritten (`docs/design-system.md` does not describe the dock). |

Verified on the Task 4 tree: `npm run build` ok, `npm test` 570/570, `npm run lint` 0 errors (18 old warnings), `scripts/verify-simplification.sh` exit 0 (C30 passes), `check-gta6-bundle.sh` and `check-starter-pack-bundle.sh` pass; the built CSS carries the six layers, the `@supports not` and reduced-transparency fallbacks and `:nth-child(-n+3)`; curl of `/` and `/blogs/building-a-nudge-service` shows `.dock-blur`, `.dock-more`, `.dock-drawer`, `.dock-chapter-space` and (on the post) `.chapter-dock`. Rulings are in the plan ledger summary given to Shashwat at the end of the session.

After the plan, at Shashwat's request: the blur peaks at 4px (`--dock-blur-max`), the end fade is 0.3, and the theme switcher has no fill at rest or on hover. Final review (fresh reviewer, `d0abce4..9c737f7`): ready to merge, no critical. Fixed: the dock buttons' focus ring is inset (the revealed X / GitHub / Email ring was clipped by `.dock-more`'s overflow), and the band hides while the drawer is open (its fade paled the scrim). Deferred minors: `NoScript.tsx:36` covers the pill on phones (pre-existing; `max-md:bottom-[4.5rem]` would fix it); stale "notch" comments in `components/gta6/game/ControlsNotch.tsx:3-4` and `game.module.css:143`; dead `margin` transition on `.dock-btn.dock-home` and its reduced-motion rule, and `.dock-rest`'s -24px clip reach; `Navbar.tsx` docstring still says "on a phone" for the drawer.

**For Shashwat to look at** (`npm run dev`, port 3001): the homepage, light and dark; a blog post with headings at a phone width (the chapter bar inside the pill, a hard load with no animation); `/cv` and the footer's last line at every width; Tab through the pill (X / GitHub / Email reveal, focus rings on round buttons); a touch tablet if possible (chevron drawer at any width); scrolling smoothness over the blur on a phone.

Gotchas: `.dock-wrap` must not take a `filter`, `opacity` or `mask` (it would become the blur's backdrop root; the old `filter: drop-shadow` on it is gone for that reason). Vice Hunt's `ControlsNotch.tsx` keeps its own notch and was not touched.

### Also this session (all committed on `home-cleanup`, not pushed)

After the org page work below: Impact as a result headline (`7e90e17`), the book page trimmed with Buy as a link (`a8519c8`, `/books` and `/shelf` unchanged by choice), the homepage stack without an AI row and with Figma under Frontend (`25069dd`, `d3c8c6a`), and the hero intro repositioned as a design engineer (`8026b28`, `64fb3fe`: role "Design Engineer · Frontend", phrase "feel crafted", lede "I ship fast, polished interfaces and the design systems behind them, for top AI and Web3 teams."). The CV headline is "Design Engineer | Frontend | 5+ Years | React, Next.js, TypeScript, Figma" and the PDF was re-rendered (one page). `data/agent-memory.md` follows every change. Last full gates (on `d3c8c6a` minus build; build last ran on `8026b28`): tests 570/570, verify exit 0, lint 0 errors, both bundle checks pass.

**Open for Shashwat:** the site's metadata description ("Frontend Engineer | Expert in Crafting Quality Interfaces", `app/layout.tsx`) still uses the old positioning; push and open the PR once he has looked; commit the uncommitted chat changes (`components/ChatBot.tsx`, `app/offcod8/page.tsx`) as their own commit first.

### Latest: org pages trimmed in place (branch `home-cleanup`, not pushed)

Spec `docs/superpowers/specs/2026-12-09-org-page-trim-design.md`, plan `docs/superpowers/plans/2026-12-09-org-page-trim.md` (layout A and "products linked in the intro" picked by Shashwat in the visual companion; Dehidden's intro rewritten at his OK). `/work/<org>` now: logo and `h1`, the intro with each product linked to its entry (`mention` on each diary entry, `lib/orgIntro.ts`), one meta line (`components/common/MetaLine.tsx`, shared with `CaseStudy`), projects, then the entries (title as `h2`, one meta line with the stack as icons, no "What it does" label, Impact as a sentence). Deleted: the Key contributions index, `OrgChips.tsx`, `Callout.tsx`, `LiveLink.tsx` with its shimmer CSS and `liveSheen` token. `data/agent-memory.md` follows Dehidden's new intro.

Verified on the Task 4 commit: `npm run build` ok (all three org pages prerendered), `npm test` 563/563, lint 0 errors (18 old warnings), verify exit 0, both bundle checks pass; the dev server's `/work/shopos` links 3 products, `/work/dehidden` 5, `/work/copestudio` none. No browser check (Shashwat looks: the three org pages, light and dark, a narrow window).

Final review (fresh reviewer): no critical issues. Fixed: Dehidden's lone X link was labelled "Site" (now `orgLinks` in `lib/orgIntro.ts` names it "X"); product marks sat before "the"/"NFT" (mentions now start at the product's name, tested). Tests 567/567 after the fixes. Deferred minors for Shashwat: `app/work/[org]/markdown/route.ts:44` still emits "## Key contributions" for every org; `ProductMark.tsx:5` docstring names the deleted index; the overlap branch in `splitMentions` has no unit test; Dehidden's Projects grid and its entries still repeat PlayAI Hub, CB × Polygon and Copilot (the spec kept the grid).

Then, at Shashwat's pick (option 1 of four in the companion), Impact is a result headline: the `Label`, `impact` (a headline, at most 90 characters, tested) in `text-lg font-medium`, and the optional `impactDetail` muted under it (spec `docs/superpowers/specs/2026-12-09-impact-headline-design.md`). Tests 568/568, verify exit 0.

Then the book page (`/books/[slug]`, spec `docs/superpowers/specs/2026-12-09-book-page-trim-design.md`, trimmed version picked in the companion): one `MetaLine` (author, "N of M chapters", Reading/Completed, "Buy" as a `MetaLink`, not a CTA, at Shashwat's request), no pills or divider, chapters as a plain numbered list (titles wrap, a check on read ones), cover in colour. `/books` and `/shelf` unchanged by choice. `components/common/Link.tsx` deleted (its only user); verify check C27 still greps for `<LinkCTA` and now always counts 0. Build ok, tests 568/568, lint 0 errors, verify and both bundle checks pass.

Still uncommitted from earlier in the session: the chat panel changes in `components/ChatBot.tsx` and `app/offcod8/page.tsx` (see the next section's "Decided"). CLAUDE.md's matching Button line went in with the org page header commit.

### Latest: project pages in one column, homepage cleanup and a11y fixes (branch `home-cleanup`, not pushed)

Branch `home-cleanup` sits on `master` at `d8678a3` (badge PR #91 merged; local `master` fast-forwarded). Spec `docs/superpowers/specs/2026-12-09-project-page-one-column-and-home-fixes-design.md`. Reviews that led here used the jakubkrehel skills installed globally on 2026-12-09 (`~/.claude/skills/better-*`, `interface-review`, `viewport-audit`; `better-writing`, `better-motion` and `afk` were left out on purpose, they overlap existing skills). Layouts and homepage changes were picked by Shashwat in the visual companion (mockups in the git-ignored `.superpowers/brainstorm/`).

| Commit | What |
|---|---|
| `fb10e5e` | Both project pages render `components/project/CaseStudy.tsx` (layout B: one meta line, one heading per section, "Built with" row); `ProseGutter` deleted; always-visible "Watch demo" pill. Homepage: Work tags gone, one list row style, hero lede without the email, one dot-label size, `Section` label `mb-3`, Closing/Footer links aligned, footer dividers gone. A11y: ChatBot names, focus in/out, Escape, readOnly while streaming, viewport caps; forced-colors-safe focus outlines; touch devices of any width get the dock drawer (incl. a new upright drawer beside the >=1280px left dock); Currently grouped by labelled rows, backend/testing tint tokens deleted. CLAUDE.md and design-system doc updated. |
| `1067107` | Review fixes: Escape closes the chat only when focus is in it (it used to also close it, aborting a reply, when Escape was meant for the palette or drawer); stale tint comments; stack groups get `role="group"` + `aria-labelledby`. |

Verified on `fb10e5e`: `npm run build` ok, `npm test` 553/553, `npm run lint` 0 errors (18 pre-existing warnings), `scripts/verify-simplification.sh` exit 0, `check-gta6-bundle.sh` and `check-starter-pack-bundle.sh` pass. On `1067107`: tsc clean, tests 553/553, verify exit 0, eslint 0 errors on the touched files (no rebuild). Fresh-reviewer verdict on `fb10e5e`: no critical or important issues; minor ones fixed in `1067107` except those below. No browser check was run (Shashwat verifies visually).

**Next step:** Shashwat checks it visually (homepage, the chat widget, `/work/dehidden/coinbase-polygon-nft`, a side project like `/project/<slug>`, a touch tablet if possible), then push and open the PR to `master`. Read first: this section, then the spec.

**Decided 2026-12-09 (uncommitted, in `components/ChatBot.tsx`):** the bubble's no-op `-md:hidden` is dropped (looks the same, still shows on phones); on `(pointer: coarse)` opening the chat focuses the Close button instead of the input, so the keyboard does not rise at once. Also at Shashwat's request: the send button is now the tactile `Button` (`size="icon"`, CLAUDE.md updated), and the panel is one `bg-card` surface (no header or input bands, no input divider, the brand-mark watermark removed, Truffy's bubbles `bg-elevated` without a border, the input transparent). Checked: tsc clean, eslint 0 errors on the file, verify exit 0.

**Left as is (minor, from the review):** a one-item highlights list renders as a paragraph (`CaseStudy.tsx`); the "Watch demo" pill uses the browser's default focus ring; `Projects.tsx` keeps an `external` arrow branch that no project uses yet.

**Not in scope, noticed:** `app/markdown/route.ts:27` and `public/.well-known/llms.txt` still say Shashwat works at ShopOS, while `data/agent-memory.md` says that role ended. Remaining homepage review items not yet done: no skip link, the hero phrase/ring/live glyph have no pause control, chat replies are not announced (`role="log"` / status), the Doto `ROND` axis is never loaded (`axes: ["ROND"]` in `app/layout.tsx`), MarginNote `leading-none`, the ticker's decorative `✦`, near-duplicate grey tokens in light mode.

**Gotchas:** the visual companion's `/files/` route serves only files at the top of the content folder (no subfolders). Tailwind's custom `-md:` variant really is a no-op here; three ChatBot uses were fixed to `max-md:`.

### Earlier: badge panel, socials on the badge, closing sign removed (branch `compact-badge`, PR to `master`)

All on `compact-badge`, after the holo strip below. Spec `docs/superpowers/specs/2026-12-07-badge-panel-design.md` (no plan: small iterative changes picked in the Visual Companion).

- Bottom of the badge: a progressive blur from three pre-blurred copies (`npm run badge:frost`, `BLUR_SIGMA` in `lib/starter-pack/frost.ts`), no fill, an ink pill "SHIPPED 08" / "HIDE". The strip shows only "offcod8." in the dot face.
- The hero's social row is gone; GitHub, LinkedIn and X are bare icons in the badge's top-right corner (and stay in the footer and closing section).
- A pointer or keyboard focus on a link or the toggle steadies the badge (`CALM`, `CALM_TARGET`); calming the whole badge killed throws, so never do that.
- `.hang` is `pointer-events: none`, `.card` `auto`: the 3D-turned card's top-right corner sat behind `.hang`'s plane and ate real clicks on GitHub.
- The photo is grayscale (static `filter` on `.figure` and `.frost`).
- The closing section's dot-matrix "LET'S BUILD" sign (`DotMarquee`) is deleted.
- Then (branch `badge-hero-corner`): the badge hangs in the hero column's top-right corner, its bottom on the big headline's bottom, about 121 CSS px wide (spec `docs/superpowers/specs/2026-12-07-badge-hero-corner-design.md`).
- Final review (fresh reviewer, whole branch): no critical issues; both important ones fixed (the calm/throw bug above, stale `data/agent-memory.md` badge line), plus small cleanups. Gates on the committed state in a clean worktree: vitest all pass, tsc clean, lint 0 errors (18 warnings, 19 on master), verify all pass, `npm run build` ok, both bundle checks pass.

### Done: tactile CTA button (branch `tactile-cta-button`, off `remove-candy-theme`, not pushed)

Spec `docs/superpowers/specs/2026-12-07-tactile-cta-button-design.md`, plan `docs/superpowers/plans/2026-12-07-tactile-cta-button.md` (all four tasks complete).

| Commit | What |
|---|---|
| `645540a` | Stock shadcn Button (new-york-v4, `radix-ui`); `components.json` iconLibrary `phosphor`; `@radix-ui/react-slot` dropped. |
| `1588708` | The tactile look: `btn-tactile` on `default` / `secondary` / `outline`, paint in an unlayered block in `app/globals.css`; verify check C26. |
| `a94812b` | Every CTA in the spec moved onto `<Button>`; verify check C27. |
| `d2f21d2` | CLAUDE.md convention, design-system doc and skill, the plan. |
| `00a2341` | Review fixes: disabled dim, copyable closing email, sm icon on the book link, stale docs. |

Verified (after `00a2341` unless noted): `npm test` 510/510, `npm run lint` 0 errors (18 old warnings), `npx tsc --noEmit` clean, `./scripts/verify-simplification.sh` all pass (C26 and C27 each seen failing before the fix). On `d2f21d2`: `npm run build` OK, both bundle check scripts exit 0, and `.btn-tactile` sits outside every layer in the built CSS. A fresh reviewer read `72ce468..d2f21d2`: ready to merge, no critical or important findings; its minors were fixed in `00a2341`.

Not done: a look in the browser (Shashwat checks). Worth checking: the hero pair, the closing email and Mint your souvenir, /swoopy, /cv, a blog post footer, a book page and the 404, in light and dark.

### Earlier: Candy theme removed (branch `remove-candy-theme`, 4 commits, not pushed)

See that branch's commits `1f8a353..72ce468`; verified and reviewed in the previous session. `tactile-cta-button` contains it.

### Later the same day (all on `tactile-cta-button`, committed)

- Button corners 9px (`calc(var(--radius) - 3px)`); hero "Get in touch" is `secondary`; hero socials were 32px `outline` icon Buttons (since removed: the socials moved onto the badge).
- Paint is now the "surface" recipe Shashwat picked (spec `docs/superpowers/specs/2026-12-07-surface-cta-paint-design.md`, plan `docs/superpowers/plans/2026-12-07-surface-cta-paint.md`, both done): `--surface-*` in oklch, light and dark, verify check C28.
- Stack pills: one 28px size, `gap-2` rows, same surface on the card colour, no border (it caused a doubled bottom line), tints via `data-tone`.
- Gates after the last commit: tsc clean, lint 0 errors, verify all pass; build and both bundle checks passed after the surface repaint.

## Done: compact starter pack badge (branch `compact-badge`, off `tactile-cta-button`, not pushed)

Spec `docs/superpowers/specs/2026-12-07-compact-badge-design.md`, plan `docs/superpowers/plans/2026-12-07-compact-badge.md` (all three tasks done, built with subagents, each task reviewed, then a whole-branch review and one fix wave).

| Commit | What |
|---|---|
| `9046ba7` | Pure physics: open floor (`Box.floor`), entering balls (`Ball.inside`), `spawnBalls`, `hasFallen`, and `lib/starter-pack/tray.ts` (open, close, step, settle). |
| `655b057` | The paper badge: geometry in `layout.ts` (256 x 368 card units, scale 0.4 to 0.5, so 128 CSS px), new Card, strap and metal clip, hook wired to the tray, old pods/ticket/fonts/themes/assets deleted. `BREEZE.strength` 70 to 88 (the shorter arm stood still). |
| `ea89927`, `214180f` | Bundle check patterns, CLAUDE.md bullet, agent memory line. |
| `216abac` | Review fixes: quick reopen keeps resting bubbles, per-token colour test, badge wording. |

Verified after `216abac`: `npm test` 524/524, tsc clean, lint 0 errors (18 old warnings), verify all pass. After `ea89927`: `npm run build` OK, `check-starter-pack-bundle.sh` and `check-gta6-bundle.sh` exit 0, and the badge patterns match its own lazy chunk (not vacuous).

**Not done, and the merge gate:** Shashwat's hand check on `npm run dev` (port 3001) at 1280px and wider, light and dark: drop-in, breeze (is 88 right?), holding, the button by mouse and keyboard (no drag or poke on press), open, poke, close mid-drop, double-press, reduced motion.

Rulings made during the build (check these):
- Breeze 88 and the lanyard anchor test lengthened to 3600 steps: accepted; the "keeps swaying" test margin is thin (0.146 vs 0.15).
- The eight logo backgrounds load when the badge mounts, not on first open (about 68 KB): left as is.
- A double-press 0.2 to 0.3 s apart can pop a mostly clipped bubble back up onto the floor: accepted as smaller than the old respawn jump.
- Parked for the next plan's first task: the garbled comment at `lib/starter-pack/lanyard.test.ts:12` (should say 2400 steps, about 20 s) and "card" wording left in `bubbles.ts` comments.

## Done: holographic glass strip (branch `compact-badge`, not pushed)

Spec `docs/superpowers/specs/2026-12-07-badge-holo-glass-design.md`, plan `docs/superpowers/plans/2026-12-07-badge-holo-glass.md` (all four tasks, built natively in one session).

| Commit | What |
|---|---|
| `e755b2e` | Background brand mark removed (components, CSS, tokens, GTA rule, CLAUDE.md bullet); verify check C29; `brandBitmap.ts` moved to `lib/` with `markMaskUrl()`. |
| `431cedc` | `lib/starter-pack/holo.ts` (foil layer, reach, mark, `foilShift`, `foilMoved`) and `FIGURE` in `layout.ts`, tested. |
| `67bfb94` | The face: figure across the whole card, frosted strip (`mascot-frost.webp` from `npm run badge:frost`), tint, foil, glint, the dot mark with its deep foil, bright edge. |
| Task 4 | The loop slides the foils and glint with the swing and mouse tilt (transform only, unchanged writes skipped); CLAUDE.md badge bullet. |

Verified after Task 4: `npm test` 535/535, tsc clean, lint 0 errors (18 old warnings), verify all pass (C29 seen failing first), `npm run build` OK, `check-starter-pack-bundle.sh` and `check-gta6-bundle.sh` exit 0, and `mascot-frost.webp` is named in the badge's lazy chunk (the check is not vacuous).

Ruling to check: `foilMoved` treats exactly 0.05 as moved (a 1e-9 allowance for float error).

**Not done, and the merge gate:** Shashwat's hand check on `npm run dev` (port 3001) at 1280px and wider, light and dark: the face clears the strip; the frost lines up with the sharp figure at the strip's edge; the foil's colour and strength; the sweep while it swings, when dragged hard and under the mouse; the mark reads as etched (unlit dots faint); reduced motion keeps it still; the homepage header without the background mark; GTA mode still fine. The compact badge's own hand checks (above) still stand.

## Gotchas learned

- A plain `npx shadcn add <x>` serves **v3** files here (it sees `tailwind.config` in `components.json`). Add from `https://ui.shadcn.com/r/styles/new-york-v4/<x>.json`, then check the `cn` import: the CLI once rewrote it to an npm package named `cn` and installed that.
- The tactile CSS is unlayered, so Tailwind classes passed to a tactile Button cannot change colour, background, border, radius, opacity, position or transition. Layout classes work.
- `components/gta6/track.ts` has an unrelated uncommitted change. Stage by name, never `git add -A components`.

## Open decisions for Shashwat

- Review minors left open: the toggle shows "HIDE" while its accessible name stays "Show what I shipped" (WCAG 2.5.3, label in name); the badge mounts before `<About>` in `app/page.tsx`, so its four controls come first in tab order; `frost.ts` still saturates copies that are now shown grayscale; a few weak tests (`socials.test.ts` About check, `PANEL.h` literal, the frost "new figure" check covers one level).
- Pull any of the borderline controls onto the Button (card Download/Share, /offcod8 Enter, Show all, dice Roll pill, Watch demo label, filter chips)?
- Merge the three duplicate public assets (about 45 KB)?

## Uncommitted changes

- `components/ChatBot.tsx` and this file (the two chat decisions above). Commit with the branch once Shashwat has looked.
