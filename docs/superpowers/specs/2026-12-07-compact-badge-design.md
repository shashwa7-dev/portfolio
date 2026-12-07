# Compact starter pack badge

Date: 2026-12-07. Size: a project (replaces the starter pack card's face; the lanyard and physics stay).

## Intent

The hanging "OFFCOD8 STARTER PACK" blister card says too much. Shashwat wants it simplified and **very compact and small**: his figure, **OFFCOD8** as the name, only the essential information, and the shipped-logo bubbles behind **one small tactile button on the card**. References: a black ID-badge hard case on an orange strap (panel grid, big name, a vertical "07" with an orange dot) and a light ID card with the photo as a cover, a notched name panel and a metal lanyard clip. Colours must come from the site's own tokens.

## Approaches (compared in the Visual Companion)

- Six layouts (cover + notched panel, full-bleed cover, two cards, framed window, side strip, round portrait) × three token-only colour sets (Paper + ink, Ink, Amber). **Picked: layout 5, the side strip, in Paper + ink.**
- Showing the bubbles: drop into the window over a faded figure, flip the card to a "shipped." back, or a pouch below the card. **Picked: the bubbles drop naturally into the figure side, above the figure, which is not faded.**
- Reference: `.superpowers/brainstorm/20686-1796647692/content/badge-layouts-v2.html` (layout 5, palette "paper") and `badge-drop.html` (the drop).

## Decisions

1. **Card face** (design units; preview card 128 × 184, rounded 10):
   - **Strip**, 30 wide on the left, divided from the window by a 1px ink line at 20%: an amber dot at the top, "offcod8." running bottom-to-top (DM Sans semibold, tight tracking, ink; the period in amber 700), and at the bottom the count "08" in mono, muted, also vertical. The count is the number of bubbles in the config, two digits.
   - **Window**, the rest: `--secondary` behind the mascot, cropped from the cap to about the waist (the image at 175% of the window's height, top-aligned and centred), so the face and the offcod8 T-shirt both show.
   - A slot hole centred at the top for the clip.
2. **Colour (Paper + ink, site tokens only):** card `--background` (paper), window `--secondary`, type `--foreground` (ink), count `--muted-foreground`, accent amber 700 (the "Open to work" ink), strap `--foreground`, a metal clip. The card is a physical object: it stays paper on the dark page too, as previewed. Its edge and shadow follow the site's surface recipe.
3. **Hang:** strap, metal clip and slot replace today's lanyard look. The lanyard verlet physics, the drop-in entrance, the breeze, holding to stop it, desktop only (from 1280px), loaded by `StarterPackMount` after load and idle, never SSR, and `scripts/check-starter-pack-bundle.sh` all stay. Placement and scale in `lib/starter-pack/layout.ts` are re-fitted to the smaller card (it must still keep at least 40px clear of the hero text).
4. **The button:** a 22-unit round tactile button (the surface recipe at chip scale) with an amber dot, at the window's bottom right, always above the bubbles. It is a toggle (`aria-pressed`, a name such as "Show what I shipped"); the dot shrinks while open.
   - **Open:** the eight bubbles from `starterPack.bubbles` (all of today's SHIPPED logos) spawn just above the window and drop in with today's physics (`stepBalls`: gravity that follows the card's tilt, wall and ball restitution, rest speed, floor friction), knock together and settle at the bottom, **above the figure** (z-index over it, figure untouched).
   - **Close:** the floor opens; the bubbles fall out of the bottom and are removed once below the window, leaving the figure clear.
5. **Bubbles keep today's behaviour:** pressing one pokes it (`poke`: it squashes and jumps), so it bounces off the walls and the others; the billiard clack plays on collisions exactly as now (`clackSound.ts`, loaded only after the first press). Radii scale with the window (two big, six small, as in the config).
6. **Reduced motion:** no drop and no fall; the button shows or hides the bubbles in place at rest. No breeze, as today.
7. **Removed from the card:** the "STARTER PACK" subtitle, the "HI :)" greeting, the "OPEN TO WORK" badge, the "BLR" stamp, the "ESSENTIALS" pods, the "SHIPPED" label, the warning line, the ticket and QR, and the sky theme. Their config fields and code go; assets used only by them are deleted.

## Non-goals

No card on tablets or phones (unchanged). No new sounds. No change to the hero or the rest of the homepage.

## Left to the builder

The card's real size in its own units and the scale range; the spawn pattern and drop timing; how the open floor is expressed in the pure physics (a tested option on the box or the step); the exact list of assets that become unused (check each against the whole repo before deleting).
