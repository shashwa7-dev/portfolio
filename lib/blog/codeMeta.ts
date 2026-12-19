/**
 * A post's code fence can carry a file head in its meta string:
 *
 *     ```ts title="lib/dismiss.ts" href="https://github.com/…#L1-L4"
 *
 * Values are bare (`title=dismiss.ts`) or quoted with either quote style, and a
 * quoted value keeps its spaces, `=` signs and the other quote.
 */
const PAIR = /([A-Za-z][\w-]*)=(?:"([^"]*)"|'([^']*)'|(\S+))/g;

export function parseCodeMeta(meta: string | null | undefined): { title?: string; href?: string } {
  const out: { title?: string; href?: string } = {};
  if (!meta) return out;
  for (const [, key, double, single, bare] of meta.matchAll(PAIR)) {
    const value = double ?? single ?? bare;
    if (key === "title" || key === "href") out[key] = value;
  }
  return out;
}

const LABELS: Record<string, string> = {
  ts: "TypeScript",
  tsx: "TypeScript",
  typescript: "TypeScript",
  js: "JavaScript",
  jsx: "JavaScript",
  javascript: "JavaScript",
  bash: "Bash",
  sh: "Bash",
  shell: "Bash",
  json: "JSON",
  sql: "SQL",
  css: "CSS",
  rust: "Rust",
  python: "Python",
  py: "Python",
  env: "Env",
  output: "Output",
};

/** The fence's language id from the `language-*` class MDX gives its `code`. */
export function languageOf(className: string | undefined): string | undefined {
  return className?.match(/(?:^|\s)language-(\S+)/)?.[1];
}

/** The code head's label when the fence names no file. */
export function languageLabel(className: string | undefined): string {
  const lang = languageOf(className);
  return (lang && Object.hasOwn(LABELS, lang) && LABELS[lang]) || "Text";
}

type Node = { type: string; lang?: string | null; meta?: string | null; data?: Record<string, unknown>; children?: Node[] };

/**
 * MDX drops a fence's meta string on the way to HTML. This keeps it on the
 * `code` element as `data-meta`, where `CodeBlock` reads the file head from it.
 * A fence with no language becomes `text`, so it is shown unhighlighted, as
 * the blog-kit skill promises.
 */
export function remarkCodeMeta() {
  const visit = (node: Node) => {
    if (node.type === "code") node.lang ??= "text";
    if (node.type === "code" && node.meta) {
      const data = (node.data ??= {});
      const props = (data.hProperties ??= {}) as Record<string, unknown>;
      props["data-meta"] = node.meta;
    }
    node.children?.forEach(visit);
  };
  return (tree: Node) => visit(tree);
}
