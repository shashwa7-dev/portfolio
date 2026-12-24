import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { films, getFilm, runtime, soundBars } from ".";
import { filmMarkdown } from "./markdown";
import { CREATIVE_SLUGS } from "./slugs";
import type { TShot } from "./types";

/** Every string and every picture anywhere in a record. */
function walk(value: unknown, strings: string[] = [], shots: TShot[] = []) {
  if (typeof value === "string") strings.push(value);
  else if (value && typeof value === "object") {
    if ("src" in value) shots.push(value as TShot);
    Object.values(value).forEach((v) => walk(v, strings, shots));
  }
  return { strings, shots };
}

it("lists the same films the proxy knows", () => {
  expect(CREATIVE_SLUGS).toEqual(films.map((f) => f.slug));
  expect(getFilm("nope")).toBeUndefined();
});

describe.each(films.map((film) => [film.slug, film] as const))("%s", (_slug, film) => {
  const { strings, shots } = walk(film);

  it("has every picture, each with a description", () => {
    expect(shots.length).toBeGreaterThan(0);
    for (const shot of shots) {
      expect(existsSync(`public${shot.src}`), shot.src).toBe(true);
      expect(shot.alt.length, shot.src).toBeGreaterThan(10);
    }
  });

  it("has a link preview (npm run og:films)", () => {
    expect(existsSync(`public/og/film-${film.slug}.jpg`)).toBe(true);
    expect(film.share.description.length).toBeLessThanOrEqual(160);
  });

  it("has no em-dash", () => {
    expect(strings.filter((s) => /[—–]/.test(s))).toEqual([]);
  });

  it("says its question and its closing thought once", () => {
    for (const once of [film.ask, film.close]) expect(strings.filter((s) => s.includes(once))).toHaveLength(1);
  });

  it("tells the whole page in markdown", () => {
    const md = filmMarkdown(film);
    for (const section of film.sections) {
      expect(md).toContain(`## ${section.title}`);
      if (section.kind === "songs") for (const s of section.songs) expect(md).toContain(s.song);
    }
    expect(md).toContain(film.credit);
    expect(md).toContain(film.close);
    expect(md).toContain(runtime(film));
  });

  it("gives every bar of the sound graph a song in order", () => {
    for (const section of film.sections) {
      if (section.kind !== "songs") continue;
      const bars = soundBars(section.sound);
      expect(bars).toHaveLength(240);
      const order = [...new Set(bars.map((b) => b.song).filter(Boolean))];
      expect(order).toEqual(section.songs.map((_, i) => i + 1));
      for (const b of bars) expect(b.state === "none", `song ${b.song}`).toBe(b.song === 0);
    }
  });
});
