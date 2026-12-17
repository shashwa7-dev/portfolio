import { shoposStory } from "./shopos";
import { caseStudies } from "./stories";
import type { TCaseStudy, TOrgStory } from "./types";

export { caseStudies };

const orgStories: TOrgStory[] = [shoposStory];

export function getOrgStory(org: string): TOrgStory | undefined {
  return orgStories.find((s) => s.org === org);
}

export function getCaseStudy(org: string, slug: string): TCaseStudy | undefined {
  return caseStudies.find((s) => s.org === org && s.slug === slug);
}

export function studiesFor(org: string, productId: string): TCaseStudy[] {
  return caseStudies.filter((s) => s.org === org && s.productId === productId);
}

/** The next story at the same org; the last one leads back to the first. */
export function nextCaseStudy(study: TCaseStudy): TCaseStudy {
  const siblings = caseStudies.filter((s) => s.org === study.org);
  return siblings[(siblings.indexOf(study) + 1) % siblings.length];
}
