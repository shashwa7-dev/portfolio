import { isValidElement, type ComponentPropsWithoutRef } from "react";
import { languageLabel, languageOf, parseCodeMeta } from "@/lib/blog/codeMeta";
import CopyButton from "./CopyButton";

type CodeProps = { className?: string; children?: unknown; "data-meta"?: string };

/**
 * A post's code fence, framed like a drawn figure and the project cards: a
 * head on the grey shell, then the `pre` MDX renders in a white card. The head names the file from the fence's meta (`title="…"`, linked when it
 * also has an `href`), or else the language, and carries Copy. Copy gets the
 * fence's raw source, not the highlighted markup.
 */
export default function CodeBlock({ children, ...props }: ComponentPropsWithoutRef<"pre">) {
  // A raw `<pre>` written into the MDX has no fence behind it: leave it alone.
  if (!isValidElement<CodeProps>(children)) return <pre {...props}>{children}</pre>;

  const code = children.props;
  // MDX ends every fence's text with a newline; the reader's copy should not.
  const source = typeof code.children === "string" ? code.children.replace(/\n$/, "") : "";
  const { title, href } = parseCodeMeta(code["data-meta"]);
  const link = title && href && /^https?:\/\//.test(href) ? href : undefined;

  return (
    <figure className="code" data-lang={languageOf(code.className) ?? "text"}>
      <div className="code-head">
        {link ? (
          <a href={link} target="_blank" rel="noopener noreferrer">
            {title}
            <span aria-hidden> ↗</span>
          </a>
        ) : (
          <span>{title ?? languageLabel(code.className)}</span>
        )}
        {source ? <CopyButton text={source} /> : null}
      </div>
      <div className="code-card">
        <pre {...props}>{children}</pre>
      </div>
    </figure>
  );
}
