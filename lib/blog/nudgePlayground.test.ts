import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import NudgePlayground from "@/components/blog/figures/NudgePlayground";
import Playground from "@/components/blog/figures/nudge/Playground";
import { duration, ease } from "@/lib/motionVariants";

/** The nudge post's playground: a plain window and a player in a drawn figure's shell, employer-free, its motion on named tokens. */
const frame = renderToStaticMarkup(createElement(NudgePlayground, { caption: "Saying no stays easy." }));
const html = renderToStaticMarkup(createElement(Playground));
const css = readFileSync(resolve(__dirname, "../../app/globals.css"), "utf8");
const src = readFileSync(resolve(__dirname, "../../components/blog/figures/nudge/Playground.tsx"), "utf8");

describe("NudgePlayground", () => {
  it("is a numbered figure in the drawn figures' shell", () => {
    expect(frame).toMatch(/^<figure class="post-fig" data-count="figure"><div class="fig-shell">/);
    expect(frame).toMatch(/<figcaption>Saying no stays easy\.<\/figcaption><\/figure>$/);
  });

  it("needs a caption", () => {
    expect(() => renderToStaticMarkup(createElement(NudgePlayground, { caption: "" }))).toThrow(/<NudgePlayground>: caption/);
  });

  it("puts a plain window in the card and the player under it", () => {
    expect(html).toMatch(/^<div class="np"><div class="fig-card np-window" role="group" aria-label="A pretend app">/);
    expect(html).not.toMatch(/np-(side|tiles|tabs|meter|chrome|avatar)/);
    expect(html).toContain(
      '<div class="np-now"><span class="np-count">01 / 06</span><p class="np-copy"><span class="np-name">Top banner</span> Pushes the page down and rotates.</p></div>'
    );
  });

  it("starts with nothing showing and every nudge closed and inert", () => {
    expect(html).not.toMatch(/data-open/);
    expect(html.match(/data-nudge="(banner|toast|card|dialog|gate)"[^>]*inert=""/g)).toHaveLength(5);
  });

  it("puts the player in one row with no buttons but the timeline's", () => {
    expect(html).toMatch(/<div class="np-foot"><div class="np-now">.*?<\/p><\/div><div class="np-track" role="group" aria-label="Nudges">(<button[^>]*>(<span[^>]*><\/span>)?<\/button>){6}<\/div><p class="sr-only"/);
    expect(html).not.toMatch(/data-size="icon|np-controls|np-pause|np-stepper|np-desc|slideshow"/);
  });

  it("has a timeline of six steps that show their kind, the first current", () => {
    expect(html.match(/aria-label="Show [^"]+"/g)).toHaveLength(6);
    expect(html.match(/aria-current="step"/g)).toHaveLength(1);
    expect(html).toContain('aria-label="Show Top banner" aria-current="step" data-seg="here"><span class="np-seg-fill" data-fill="full"></span>');
    expect(html.match(/data-seg="next"/g)).toHaveLength(5);
  });

  it("gives a modal aria-modal only when the reader opened it", () => {
    expect(html).toMatch(/role="dialog"(?![^>]*aria-modal)/);
    expect(html).toMatch(/role="alertdialog"(?![^>]*aria-modal)/);
    expect(src).toContain('const ariaModal = (k: Modal) => (open[k] && by === "reader" ? "true" : undefined);');
  });

  it("says what happens in one polite live line, read out but not shown", () => {
    expect(html.match(/aria-live="polite"/g)).toHaveLength(1);
    expect(html).toContain('<p class="sr-only" aria-live="polite"></p>');
  });

  it("adds no landmarks inside the post", () => {
    expect(html).not.toMatch(/<(main|nav|header|aside|footer)\b|role="(region|navigation|banner|main|complementary)"/);
  });

  it("names no employer", () => {
    expect(`${html}\n${src}`).not.toMatch(/sloosh|shopos/i);
  });

  it("mirrors its motion tokens in CSS", () => {
    expect(css).toContain(`--duration-nudge-turn: ${duration.nudgeTurn}s;`);
    expect(css).toContain(`--duration-nudge-dwell: ${duration.nudgeDwell}s;`);
    expect(css).toContain("animation: nudge-turn var(--duration-nudge-dwell) linear forwards;");
    expect(css).toContain(`--ease-drawer: cubic-bezier(${ease.drawer.join(", ")});`);
    expect(css).toContain("animation: nudge-turn var(--duration-nudge-turn) linear forwards;");
  });

  it("keeps the banner turning under reduced motion, its segment full", () => {
    expect(css).toMatch(/animation-name: nudge-hold;\s*animation-duration: var\(--duration-nudge-turn\) !important;/);
  });
});
