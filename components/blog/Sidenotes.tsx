"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { placeNotes } from "@/lib/blog/placeNotes";

/** Space between two margin notes when one is pushed below the other, in px. */
const NOTE_GAP = 16;
/** Space between the measure's right edge and the notes, in px. */
const NOTE_OFFSET = 40;
/** The class on the article that hides its endnotes while the margin holds them. */
const HAS_SIDENOTES = "has-sidenotes";

type Note = { id: string; n: string; html: string };

/**
 * A post's footnotes in the right margin, level with their markers, from
 * 1280px (the CSS shows the column from `xl`). Mounted right after the post's
 * article, inside the same positioned column. The notes are copies of GFM's
 * footnote section: from `xl` that section is visually hidden (still read by
 * screen readers, and shown again if keyboard focus lands in it), and below
 * `xl` or without JavaScript it is the endnotes. The copies are decoration,
 * so they are hidden from assistive tech and their links leave the tab order.
 */
export default function Sidenotes() {
  const box = useRef<HTMLDivElement>(null);
  const [notes, setNotes] = useState<Note[]>([]);

  // Copy the notes out of the footnote section once.
  useEffect(() => {
    const article = box.current?.parentElement?.querySelector<HTMLElement>("article.post-prose");
    const items = article?.querySelectorAll<HTMLLIElement>("section[data-footnotes] li[id]");
    if (!article || !items?.length) return;
    const found = Array.from(items, (li, i): Note => {
      const copy = li.cloneNode(true) as HTMLLIElement;
      copy.querySelectorAll("[data-footnote-backref]").forEach((a) => a.remove());
      // A note citing another note carries that marker's id: the copy must not repeat it.
      copy.querySelectorAll("[id]").forEach((el) => el.removeAttribute("id"));
      copy.querySelectorAll("a, button, [tabindex]").forEach((el) => el.setAttribute("tabindex", "-1"));
      const marker = article.querySelector(`a[data-footnote-ref][href="#${CSS.escape(li.id)}"]`);
      return { id: li.id, n: marker?.textContent?.trim() || String(i + 1), html: copy.innerHTML };
    });
    setNotes(found);
    article.classList.add(HAS_SIDENOTES);
    return () => article.classList.remove(HAS_SIDENOTES);
  }, []);

  // Place them before paint (no frame with every note stacked at the top),
  // and again whenever the article or the column changes size.
  useLayoutEffect(() => {
    const el = box.current;
    const article = el?.parentElement?.querySelector<HTMLElement>("article.post-prose");
    if (!el || !article || notes.length === 0) return;

    const place = () => {
      // Below xl the column is display: none and there is nothing to place.
      if (el.offsetParent === null) return;
      el.style.left = `${article.offsetLeft + article.offsetWidth + NOTE_OFFSET}px`;
      const origin = el.getBoundingClientRect().top;
      const asides = Array.from(el.children) as HTMLElement[];
      const items = notes.map((note, i) => {
        const marker = article.querySelector(`a[data-footnote-ref][href="#${CSS.escape(note.id)}"]`);
        return {
          anchor: marker ? marker.getBoundingClientRect().top - origin : 0,
          height: asides[i]?.offsetHeight ?? 0,
        };
      });
      placeNotes(items, NOTE_GAP).forEach((top, i) => {
        if (asides[i]) asides[i].style.top = `${top}px`;
      });
    };

    /* The marker's link points into the endnotes, which are visually hidden
       while the margin holds the notes: a click would scroll to an invisible
       spot at the article's end. The note is already beside the marker, so a
       pointer click stays put. Keyboard activation (detail 0) still follows
       the link, which shows the section through :focus-within. */
    const stay = (e: MouseEvent) => {
      if (e.detail === 0 || el.offsetParent === null) return;
      if ((e.target as Element | null)?.closest("a[data-footnote-ref]")) e.preventDefault();
    };

    place();
    const observer = new ResizeObserver(place);
    observer.observe(article);
    observer.observe(el);
    article.addEventListener("click", stay);
    return () => {
      observer.disconnect();
      article.removeEventListener("click", stay);
    };
  }, [notes]);

  if (notes.length === 0) return <div ref={box} hidden />;

  return (
    <div ref={box} aria-hidden className="post-sidenotes absolute top-0 hidden w-50 xl:block">
      {notes.map((note) => (
        <aside key={note.id} className="post-sidenote absolute left-0 w-full">
          <span className="post-sidenote-n">{note.n}</span>
          <div dangerouslySetInnerHTML={{ __html: note.html }} />
        </aside>
      ))}
    </div>
  );
}
