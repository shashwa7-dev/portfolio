import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { foilOffset, HOLO_FOIL, tiltAngle } from "./holo";
import { foilShift } from "./starter-pack/holo";

const globals = readFileSync("app/globals.css", "utf8").toLowerCase();
const badgeCss = readFileSync("components/starter-pack/StarterPack.module.css", "utf8");
/** The `--holo-foil` declaration's value, up to its semicolon. */
const holoFoil = globals.match(/--holo-foil:\s*([^;]+);/)?.[1] ?? "";

describe("the shared hologram", () => {
  it("reproduces the badge's shift", () => {
    for (const [s, x, y] of [[0, 0.3, -0.2], [0.4, -0.5, 0.5], [1, 1, 1]])
      expect(foilOffset(tiltAngle(s, x, y), y, { reach: 300, glintGain: 80, glintReach: 60 })).toEqual(foilShift(s, x, y));
  });

  it("gives the page hologram the mockup's ratios", () => {
    const w = 400, o = foilOffset(0.1, 0.2, { reach: w, glintGain: 0.9 * w, glintReach: w });
    expect(o.x).toBeCloseTo(0.1 * w * 0.8);
    expect(o.y).toBeCloseTo(0.1 * w * 0.4 + (0.2 * w * 0.8) / 3);
    expect(o.glint).toBeCloseTo(0.1 * 0.9 * w);
  });

  it("keeps the CSS foil and the baked foil on one recipe", () => {
    expect(holoFoil).not.toBe("");
    for (const stop of HOLO_FOIL.conic.stops) expect(holoFoil).toContain(`${stop.color} ${stop.deg}deg`);
    for (const b of HOLO_FOIL.blobs) expect(holoFoil).toContain(`ellipse ${b.rx}% ${b.ry}% at ${b.cx}% ${b.cy}%`);
    expect(holoFoil).toContain(`from ${HOLO_FOIL.conic.from}deg`);
    expect(badgeCss).toMatch(/background:\s*var\(--holo-foil\)/);
    expect(badgeCss).not.toMatch(/conic-gradient/);
  });

  it("ships both grain layers", () => {
    expect(globals).toMatch(/\.holo-grain\s*\{[^}]*mix-blend-mode:\s*overlay/);
    const rule = (name: string) => [...globals.matchAll(new RegExp(`\\.${name}\\s*\\{[^}]*\\}`, "g"))].map((m) => m[0]).find((r) => r.includes("url(")) ?? "";
    expect(rule("holo-grain")).toContain("width='220' height='220'");
    expect(rule("holo-grain")).toContain("basefrequency='0.7' numoctaves='3'");
    expect(rule("holo-grain-fine")).toContain("width='140' height='140'");
    expect(rule("holo-grain-fine")).toContain("basefrequency='1.4' numoctaves='2'");
    expect(globals).toMatch(/\.holo-grain-fine\s*\{[^}]*mix-blend-mode:\s*multiply/);
  });
});
