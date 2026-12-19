/**
 * Reading a figure's MDX attributes. They arrive as strings (`value="1840"`)
 * or, for a bare attribute (`accent`), as `true`. Every helper throws with
 * `where` (the kind, the figure's title and the part) so a bad post fails the
 * build with a message that says where to look.
 */

export function text(props: Record<string, unknown>, key: string, where: string): string {
  const value = props[key];
  if (typeof value !== "string" || !value.trim()) throw new Error(`${where}: ${key}="..." is required`);
  return value.trim();
}

export function optionalText(props: Record<string, unknown>, key: string, where: string): string | undefined {
  const value = props[key];
  if (value === undefined) return undefined;
  if (typeof value !== "string") throw new Error(`${where}: ${key} must be text`);
  return value.trim() || undefined;
}

export function flag(props: Record<string, unknown>, key: string): boolean {
  const value = props[key];
  return value === true || value === "true" || value === "";
}

/** A plain decimal number: no thousands separators, no units. */
export function number(props: Record<string, unknown>, key: string, where: string): number {
  const value = props[key];
  const raw = typeof value === "number" ? String(value) : typeof value === "string" ? value.trim() : "";
  if (!/^-?\d+(\.\d+)?$/.test(raw)) {
    const hint = /^\d{1,3}(,\d{3})+$/.test(raw) ? ` (write ${raw.replace(/,/g, "")})` : "";
    throw new Error(`${where}: ${key}="${value ?? ""}" is not a plain number${hint}`);
  }
  return Number(raw);
}

export function atMostOneAccent(accents: boolean[], where: string): void {
  if (accents.filter(Boolean).length > 1) throw new Error(`${where}: only one part may be accent (one accent idea per figure)`);
}

export function figureTitle(title: unknown, kind: string): string {
  if (typeof title !== "string" || !title.trim()) throw new Error(`<${kind}>: title="..." is required (it names the drawing for screen readers)`);
  return title.trim();
}

/** "1 step", "4 steps": a figure card's count. */
export function plural(n: number, one: string, many = `${one}s`): string {
  return `${n} ${n === 1 ? one : many}`;
}
