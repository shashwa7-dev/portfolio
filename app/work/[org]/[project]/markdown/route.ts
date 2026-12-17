import { caseStudies, getCaseStudy } from "@/lib/caseStudies";
import { studyMarkdown } from "@/lib/caseStudies/markdown";
import { markdownResponse } from "@/lib/markdownResponse";
import { getOrganization } from "@/lib/workData";

/**
 * Serves a case study as `text/markdown`. Reached either by direct GET on this
 * URL, or by the proxy rewriting a request with `Accept: text/markdown` from
 * `/work/<org>/<slug>`. Projects have no markdown version, so the proxy leaves
 * their pages alone (`lib/caseStudies/slugs.ts`).
 */
export const dynamic = "force-static";

export function generateStaticParams() {
  return caseStudies.map((study) => ({ org: study.org, project: study.slug }));
}

export async function GET(_req: Request, props: { params: Promise<{ org: string; project: string }> }) {
  const params = await props.params;
  const org = getOrganization(params.org);
  const study = getCaseStudy(params.org, params.project);
  if (!org || !study) {
    return new Response("Not found", { status: 404 });
  }
  return markdownResponse(studyMarkdown(study, org.name));
}
