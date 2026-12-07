# Badge: the bottom panel, the shipped button and the dot name

Date: 2026-12-07. Size: a small change on top of the holo strip (spec `2026-12-07-badge-holo-glass-design.md`). Picked in the Visual Companion (`.superpowers/brainstorm/39412-1796663100/content/`, `badge-info-v6.html` option B for the live line, `badge-info-v7.html` for the strip, regular, not italic).

## Intent

Shashwat wants the badge to say he is available and to make the bubbles toggle an obvious call to click, with readable type, and the strip to carry only the name.

## Approaches

- **Chosen:** fake the progressive blur with pre-rendered copies: three blur levels stacked in bands under the sharp figure, then a static grain and a soft partial tint, with the button straight on the blur. (A first build used the one frost copy, a heavy tint and a solid paper panel; the blur did not show and Shashwat did not want a fill behind the button, so it became three levels, a light tint and no panel fill.)
- Rejected: a live `filter` / `backdrop-filter` blur (the badge's rule against live blur; it dropped frames), and a single blurred copy crossfaded in (it reads as a fade, not a progressive blur).

## Decisions

1. **Bottom panel.** The figure goes sharp to blurred toward the bottom as a visible progressive blur: three pre-blurred copies (`light` σ2.5, `frost` σ6.5, `heavy` σ13 in the half-size image, `npm run badge:frost`) in bands under the sharp figure, each blurrier than the one above, starting below the shirt's logo (the figure stays sharp to about y 258 of 368, so the logo reads) and ramping behind the live line and the button, a static grain (an SVG noise data URI) over the blur and a soft tint (at most about half paper) at the very bottom. The bottom 98 card units of the window (the panel) have no fill: the live line and the ink button sit straight on the blur.
2. **Social links:** GitHub, LinkedIn and X (from `socialLinks`) as bare ink icons, no fill, in a column down the window's top-right corner (clear of the clip and the cap), each a 52-unit hit box (about 27 CSS px) around a 24-unit icon, with the badge steadied while the pointer or keyboard focus is on a link or the toggle (`CALM`, `CALM_TARGET`: no breeze, heavy damping; never the whole badge, which killed throws), because it otherwise drifted about 36 CSS px every couple of seconds and the links were hard to hit. They replaced a first "OPEN TO WORK" live line, then sat as paper chips on the panel before moving to the corner; and the hero's social row is removed (the badge carries them on desktop; below 1280px, where there is no badge, the footer and the dock do). The hook skips presses on them (`data-card-link`). On the panel, the toggle as an **ink pill** across the window: a bubbles icon (three circles that fill with logo colours when on), "SHIPPED" and the count "08" in the dot face; "HIDE" when on. Its accessible name stays "Show what I shipped", with `aria-pressed`.
3. **No role or name line** on the panel.
4. **The strip** holds only "offcod8." in the dot face, regular, 46 card units, ink with an amber full stop, centred on the holo glass. The dot mark, its deep foil and the strip's count are removed (this reverses decision 6 of the holo spec). `lib/brandBitmap.ts` loses its last user and is deleted.
5. **The bubbles land on the panel.** The tray's box (`WINDOW.h`) becomes 270 (368 less the 98-unit panel). The bubbles' box is clipped at the panel's top edge, so when the floor opens they drop out of sight there, before `hasFallen` removes them. The fill test still holds (about 24.6% of the smaller window).
6. **The toggle keeps its own literal paint**, not the site's tactile Button: the badge is a paper object with its own colours.

## Non-goals

No change to the strap, the physics rules, the foil's motion or the frost. No live blur.

## Left to the builder

Exact gradient stops of the fade and veil, the grain's strength, and the icon's geometry, within what the mockups show.
