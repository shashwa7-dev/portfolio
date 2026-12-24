import { films, getFilm } from "@/lib/creative";
import { filmMarkdown } from "@/lib/creative/markdown";
import { markdownResponse } from "@/lib/markdownResponse";

/** A film's page as `text/markdown`, by direct GET or through `proxy.ts`. */
export const dynamic = "force-static";

export function generateStaticParams() {
  return films.map(({ slug }) => ({ slug }));
}

export async function GET(_req: Request, props: { params: Promise<{ slug: string }> }) {
  const film = getFilm((await props.params).slug);
  return film ? markdownResponse(filmMarkdown(film)) : new Response("Not found", { status: 404 });
}
