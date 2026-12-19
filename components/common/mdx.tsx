import Link from "next/link";
import Image, { ImageProps } from "next/image";
import { MDXRemote } from "next-mdx-remote/rsc";
import { highlight } from "sugar-high";
import remarkGfm from "remark-gfm";
import React from "react";
import { slugify } from "@/lib/toc";
import { remarkCodeMeta } from "@/lib/blog/codeMeta";
import CodeBlock from "@/components/blog/CodeBlock";
import Figure from "@/components/blog/figures/Figure";
import Flow, { Lane, Step } from "@/components/blog/figures/Flow";
import Sequence, { Message, Work } from "@/components/blog/figures/Sequence";
import Grid from "@/components/blog/figures/Grid";
import Bars, { Bar } from "@/components/blog/figures/Bars";
import NudgePlayground from "@/components/blog/figures/NudgePlayground";
import Still from "@/components/blog/media/Still";
import Loop from "@/components/blog/media/Loop";
import Demo from "@/components/blog/media/Demo";

interface TableProps {
  data: {
    headers: string[];
    rows: (string | number)[][];
  };
}

function Table({ data }: TableProps) {
  let headers = data.headers.map((header, index) => (
    <th key={index}>{header}</th>
  ));

  let rows = data.rows.map((row, index) => (
    <tr key={index}>
      {row.map((cell, cellIndex) => (
        <td key={cellIndex}>{cell}</td>
      ))}
    </tr>
  ));

  /* The scroll lives on the wrapper, not on the table. Putting `overflow-x`
     on the table itself needs `display: block`, which strips its row and cell
     roles and leaves a screen reader with an unstructured run of text. */
  return (
    <div className="table-scroll">
      <table>
        <thead>
          <tr>{headers}</tr>
        </thead>
        <tbody>{rows}</tbody>
      </table>
    </div>
  );
}

interface CustomLinkProps
  extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
}

function CustomLink(props: CustomLinkProps) {
  let href = props.href;

  if (href.startsWith("/")) {
    return <Link {...props}>{props.children}</Link>;
  }

  if (href.startsWith("#")) {
    return <a {...props} />;
  }

  return <a target="_blank" rel="noopener noreferrer" {...props} />;
}

type RoundedImageProps = ImageProps;

/**
 * Images inside a post.
 *
 * `alt` is spread from the MDX author's own attributes rather than defaulted
 * here, which is why the eslint rule flags this line: an image in a post is
 * content, and inventing alt text for it would be worse than leaving the
 * author responsible for it.
 */
function RoundedImage(props: RoundedImageProps) {
  return (
    // `alt` arrives through the spread below, from the MDX author's own image
    // attributes, which the rule cannot see. Defaulting it here would invent alt
    // text for someone else's content. The directive has to sit on the line
    // directly above the element it suppresses, so it goes last.
    // eslint-disable-next-line jsx-a11y/alt-text
    <Image
      className="rounded-lg"
      {...props}
    />
  );
}

interface CodeProps extends React.HTMLAttributes<HTMLElement> {
  children: string;
}

function Code({ children, className, ...props }: CodeProps) {
  /* A fence marked `text` is a diagram, not code.
     sugar-high tokenises whatever it is handed, so box-drawing characters and
     arrows come out sprinkled with keyword and class colours, which reads as a
     syntax error rather than a picture. There is no language to detect and no
     highlighting worth doing, so those blocks pass through unhighlighted.
     A fence marked `output` is a program's output, not source: the same. */
  if (/(?:^|\s)language-(?:text|output)(?:\s|$)/.test(className ?? "")) {
    return (
      <code className={className} {...props}>
        {children}
      </code>
    );
  }
  let codeHTML = highlight(children);
  return (
    <code
      className={className}
      dangerouslySetInnerHTML={{ __html: codeHTML }}
      {...props}
    />
  );
}

interface HeadingProps {
  children: React.ReactNode;
  id?: string;
  className?: string;
}

function createHeading(level: number) {
  const Heading = ({ children, id, className }: HeadingProps) => {
    /* A heading that arrives with its own id is generated, not written: GFM's
       "Footnotes" label (`sr-only`, `id="footnote-label"`, which every marker's
       aria-describedby points at). Keep it as given, with no anchor. */
    if (id) return React.createElement(`h${level}`, { id, className }, children);
    let slug = slugify(children as string);
    return React.createElement(
      `h${level}`,
      { id: slug },
      [
        React.createElement("a", {
          href: `#${slug}`,
          key: `link-${slug}`,
          className: "anchor",
        }),
      ],
      children
    );
  };

  Heading.displayName = `Heading${level}`;
  return Heading;
}

const components = {
  h1: createHeading(1),
  h2: createHeading(2),
  h3: createHeading(3),
  h4: createHeading(4),
  h5: createHeading(5),
  h6: createHeading(6),
  Image: RoundedImage,
  a: CustomLink,
  code: Code,
  /* Every fence gets a head (its file or language) and Copy. */
  pre: CodeBlock,
  /* Pipe tables in a post become a raw `table`, not the `Table` component, so
     they need the scroll wrapper mapped on separately. Without this they are
     the one table path with no container, and since the table itself no longer
     scrolls, a wide row pushes the whole article sideways instead. */
  table: (props: React.ComponentPropsWithoutRef<"table">) => (
    <div className="table-scroll">
      <table {...props} />
    </div>
  ),
  Table,
  /* The blog kit's figures and media (docs/design-system.md, "Blog posts").
     A figure is a parent tag holding part tags with string attributes; bad
     input fails the build with a message naming the figure. */
  Figure,
  Flow,
  Step,
  Lane,
  Sequence,
  Message,
  Work,
  Grid,
  Bars,
  Bar,
  NudgePlayground,
  Still,
  Loop,
  Demo,
};

interface CustomMDXProps {
  source: string;
  components?: Record<string, React.ComponentType<any>>;
  [key: string]: any;
}

export function CustomMDX(props: CustomMDXProps) {
  return (
    <MDXRemote
      {...props}
      //@ts-ignore
      components={{ ...components, ...(props.components || {}) }}
      /**
       * GitHub-flavoured markdown, so a post can write a pipe table and get a
       * table. Without it, MDX parses the pipes as literal text and the rows
       * run together into one paragraph.
       *
       * `remark-gfm` was already a dependency, used by the chat renderer in
       * `components/chat/MarkdownMessage.tsx`. Only the blog pipeline was
       * missing it. This also restores strikethrough, task lists and bare
       * autolinks, which had the same silent failure.
       *
       * Placed after the spread deliberately: callers pass `source` and nothing
       * else, and a caller that did pass `options` would otherwise drop GFM
       * without any error to notice.
       *
       * `remarkCodeMeta` keeps a fence's meta string (`title="…" href="…"`),
       * which MDX would drop, for `CodeBlock`'s head.
       */
      options={{ mdxOptions: { remarkPlugins: [remarkGfm, remarkCodeMeta] } }}
    />
  );
}
