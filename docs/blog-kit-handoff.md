# Blog kit handoff

Updated 2026-12-18. Branch `feat/blog-kit` (from `master` at `578eec1`).

## Where things stand

- Design approved: `docs/superpowers/specs/2026-12-18-blog-kit-design.md`. Shashwat picked approach 1 (our own data-driven figure components) and the big-glyph thumbnail; the builder-check questions were settled as the "my call" items in the spec's last section (posts-only `post-prose` scope, TOC to the left margin, plain margin notes, one shared figure card, the post `/og` card keeps the site card and adds the glyph, body `text-lg` / title `text-3xl`).
- Part 1 plan written: `docs/superpowers/plans/2026-12-18-blog-kit-part-1-basics.md` (6 tasks). Not started: no product code changed yet.
- Parts 2 (figures), 3 (move the three posts), 4 (`blog-kit` skill and its verify check) have no plan yet; write each from the spec when its turn comes.
- Mockups Shashwat reacted to (git-ignored, local only): `.superpowers/brainstorm/73782-1797604130/content/` `blog-kit.html`, `thumbs-v2.html`, `approaches.html`.
- Nothing verified yet beyond reading the code: no tests, lint or build were run this session because nothing executable changed.

## Next step

Read, in order: this file, the spec, the Part 1 plan, `CLAUDE.md`. Then execute Part 1 from Task 1.

## Decisions and gotchas from this session

- Third-party skills reviewed and rejected: MengTo `illustration-flat` (five-colour palette and cartoon people break the one-accent rule; its parts-kit + palette-lint + render-sheet method is borrowed for Part 4) and superdesign `rea-growth` (paid growth teardown, unrelated).
- `StickyScrollSpyTOC` is `fixed right-6` from `xl`; Part 1 moves it to `left-6` so margin notes can take the right.
- `.prose` is shared with the case studies; every kit rule goes under `.post-prose`.
- `ogUrl` has one version (`"9"`) for all non-home cards; Part 1 adds a per-type map so only `post` bumps.
- sugar-high colours are global `--sh-*` tokens (`app/globals.css:68-81`); the kit overrides them under `.post-prose` only.
- Reuse `CopyEmailTrigger`'s pattern for Copy (`IconSwap`, `COPY_HOLD_MS` from `lib/motion/copy`).

## Uncommitted

- `docs/superpowers/specs/2026-12-18-blog-kit-design.md`, `docs/superpowers/plans/2026-12-18-blog-kit-part-1-basics.md`, this file. Ask Shashwat before committing.
- Unrelated: a stash `wip on fix/homepage-og-cache-bust before switching to master (2026-12-18)` holds the old branch's uncommitted work (`.gitignore`, `docs/HANDOFF.md`, `scripts/verify-simplification.sh` edits and untracked drafts). Its PR #99 is merged; several of its untracked files now differ from what master committed. Ask Shashwat whether to drop it or pick pieces out.
