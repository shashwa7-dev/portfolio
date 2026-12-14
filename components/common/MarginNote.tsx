import { marginNotes } from "@/lib/marginNotes";

/**
 * A handwritten aside beside a homepage row, in spearmint (`--signal`). Its
 * place follows the room in the section's content cell (an `@container`,
 * HomeSection.tsx), not the screen: from a 55rem cell, which holds the
 * measure plus the 96px note and its 16px gap, it sits in the right margin
 * beside the row, rotated; the few words wrap to two or three lines. In a
 * narrower cell it sits inline under the row, upright.
 *
 * `indent` lines the inline note up under a row's title when the row starts
 * with a logo (32px plus the row's gap); rows without one pass
 * `indent={false}`.
 *
 * Caveat comes from `--font-hand`, which the root layout already sets on
 * <body> for the visitor card. Real content, read after the row it annotates.
 */
export default function MarginNote({ id, indent = true }: { id: string; indent?: boolean }) {
  const note = marginNotes[id];
  if (!note) return null;
  return (
    <p
      className={`pt-(--s-1) ${indent ? "pl-[calc(2rem+var(--s-2))]" : ""} text-lg leading-none text-signal @min-[55rem]:absolute @min-[55rem]:left-full @min-[55rem]:top-2 @min-[55rem]:ml-4 @min-[55rem]:w-24 @min-[55rem]:pt-0 @min-[55rem]:pl-0 @min-[55rem]:transform-[rotate(var(--note-rotate))]`}
      style={{ fontFamily: "var(--font-hand), cursive", ["--note-rotate" as string]: `${note.rotate}deg` }}
    >
      {note.text}
    </p>
  );
}
