/**
 * The copy buttons' timing, on its own so the client trigger can import it
 * without pulling all of lib/motionVariants.ts into the homepage's first
 * load. lib/motionVariants.ts re-exports it: that stays the place to find it.
 */

/** How long a copy button shows its tick before it reverts, in ms. */
export const COPY_HOLD_MS = 1600;
