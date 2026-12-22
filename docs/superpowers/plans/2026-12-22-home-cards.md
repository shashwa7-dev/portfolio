# Homepage cards, fonts and playable timeline: plan

Design: `docs/homepage-cards-handoff.md` (final) and `mockups/home-work/`. Branch `feat/home-cards`. No commit until Shashwat has seen it.

1. **Fonts.** DM Mono on `--font-mono`, Cakra (subset, `next/font/local`) on `--font-cakra` as `font-cakra`. `font-label` and `font-dot` go: labels take `font-mono`, headings take `font-cakra`. The souvenir card keeps Plex under `--font-card-mono`, not preloaded, and loads its faces itself before it draws.
2. **Cards.** One `ProjectCard` with a `size` (`wide`, `half`, `third`) and a `tone`; `tone` is a required field on every project record. `GalleryFrame` is deleted once nothing uses it. Homepage Work cards come from `featuredWork` in `lib/home.ts`.
3. **Section heads, stats, footer.** Cakra sizes and the small glyph in `Reading.module.css`; footer at `text-xs`.
4. **Timeline.** `lib/homepage/tune.ts` (pure, tested, any number of years: the timeline gains a sixth on 1 January 2027), `components/home/timelineSynth.ts` (Web Audio, loaded on first interaction), `useTimelineTune.ts` (one set of handlers in `Matrix`). `lib/soundFocus.ts` lets the timeline and the dock player pause each other.
5. **Docs and gates.** `CLAUDE.md`, `docs/design-system.md`, the design-system skill; tests, `tsc`, lint, build, the verify and bundle scripts.
