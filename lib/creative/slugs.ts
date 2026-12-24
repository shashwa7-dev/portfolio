/**
 * The films with a page under /creative. Kept apart from the records so
 * `proxy.ts`, which runs on every request, does not load them.
 */
export const CREATIVE_SLUGS: string[] = ["good-kid"];
