/**
 * The case study slugs per org, and nothing else: `proxy.ts` imports this to
 * decide which pages have a markdown rendition, so the stories themselves stay
 * out of its bundle. `data.test.ts` holds it equal to `stories.ts`.
 */
export const CASE_STUDY_SLUGS: Record<string, readonly string[]> = {
  shopos: ["sloosh", "spacelab", "shared-workspaces", "gallery-tiles", "frontend-tests"],
};
