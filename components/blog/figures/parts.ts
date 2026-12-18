import { Children, isValidElement, type ComponentType, type ReactNode } from "react";

/** A part tag (`<Step>`, `<Bar>`, ...): it only carries props for its parent. */
export type Part = ComponentType<any> & { displayName?: string };

/**
 * A figure written in MDX is a parent tag holding part tags with string
 * attributes (`<Flow><Step label="..." /></Flow>`), since next-mdx-remote
 * strips `{...}` expressions. This reads each part's props, in order, and
 * fails the build on anything else inside the parent.
 */
export function collectParts(children: ReactNode, parts: Part[], where: string): { part: string; props: Record<string, unknown> }[] {
  const names = parts.map((p) => `<${p.displayName}>`).join(" or ");
  const found: { part: string; props: Record<string, unknown> }[] = [];
  for (const child of Children.toArray(children)) {
    if (typeof child === "string" && !child.trim()) continue;
    const part = isValidElement(child) ? parts.find((p) => p === child.type) : undefined;
    if (!part || !isValidElement(child)) throw new Error(`${where}: only ${names} goes inside`);
    found.push({ part: part.displayName ?? "", props: child.props as Record<string, unknown> });
  }
  return found;
}

/** A part tag. Rendered on its own, outside its parent, it fails the build. */
export function partOutside(name: string, parent: string): Part {
  const PartTag = () => {
    throw new Error(`<${name}> must sit inside <${parent}>`);
  };
  PartTag.displayName = name;
  return PartTag;
}
