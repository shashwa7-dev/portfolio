/**
 * The glyph's pattern: an FNV-1a hash of the label, so a label always gets
 * the same mark and new sections need no hand-kept table. Four to seven dots
 * are lit, so none reads as empty or as a solid block.
 */
function glyph(label: string): boolean[] {
  let h = 2166136261;
  for (const ch of label) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  const dots = Array.from({ length: 9 }, (_, i) => ((h >>> i) & 1) === 1);
  for (let i = 0; dots.filter(Boolean).length < 4; i += 2) dots[i % 9] = true;
  for (let i = 1; dots.filter(Boolean).length > 7; i += 2) dots[i % 9] = false;
  return dots;
}

/**
 * The 3x3 dot-matrix glyph at the head of a section's label row, hashed from
 * the label. Shared by `SectionLabel` (/cv, /shelf, /swoopy) and the
 * homepage's `HomeSection`. Inside a `.section-head`, hovering ripples its
 * dots (globals.css); `--dot` is the diagonal index the ripple runs on.
 */
export default function SectionGlyph({ label }: { label: string }) {
  return (
    <span aria-hidden className="section-glyph grid shrink-0 grid-cols-3 gap-0.5 text-subtle">
      {glyph(label).map((on, i) => (
        <span
          key={i}
          data-on={on ? "" : undefined}
          // Diagonal order, so the ripple runs corner to corner.
          style={{ "--dot": Math.floor(i / 3) + (i % 3) } as React.CSSProperties}
          className="h-1 w-1 rounded-full bg-current"
        />
      ))}
    </span>
  );
}
