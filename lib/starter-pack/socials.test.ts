import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const read = (...p: string[]) => readFileSync(join(...p), "utf8");

/**
 * The socials moved from the hero onto the badge (spec
 * docs/superpowers/specs/2026-12-07-badge-panel-design.md). The badge has no
 * DOM test harness here, so these read the source.
 */
describe("the badge carries the socials", () => {
  const card = read("components", "starter-pack", "Card.tsx");

  it("renders one link per social account, in place of Open to work", () => {
    expect(card).toContain("socialLinks.map(");
    expect(card).toContain("data-card-link");
    expect(card).not.toMatch(/Open to work/i);
  });

  it("never starts a drag from a press on a link", () => {
    expect(read("components", "starter-pack", "useStarterPackSim.ts")).toContain("[data-card-link]");
  });

  // components/home/ now holds the sections below the hero too; Say hi, the
  // page's last section, lists the profiles as link cards by design (spec
  // docs/superpowers/specs/2026-12-10-homepage-grid-design.md), and since
  // 2026-12-12 (Shashwat's pick) the hero's Get in touch block ends in an
  // "Elsewhere" row of the same profiles (lib/homepage/elsewhere.test.ts).
  // Every other file there must not list them.
  it("lists the socials only in the badge, Get in touch and Say hi", () => {
    for (const file of readdirSync(join("components", "home")).filter((f) => f !== "SayHi.tsx" && f !== "GetInTouch.tsx")) {
      expect(read("components", "home", file), file).not.toContain("socialLinks");
    }
  });

  it("shows them as bare icons in the badge's top-right corner", () => {
    const css = read("components", "starter-pack", "StarterPack.module.css");
    const rule = (name: string) => css.match(new RegExp(`\\.${name}\\s*\\{([^}]*)\\}`))![1];
    expect(rule("social")).not.toMatch(/background|box-shadow/);
    expect(css).toMatch(/\.social::before\s*\{[^}]*border-radius:\s*50%/);
    expect(rule("socials")).toMatch(/top:/);
    expect(rule("socials")).toMatch(/right:/);
  });

  // The card is turned in 3D inside .hang (preserve-3d), so its top-right
  // corner sits behind .hang's own flat plane. If .hang caught the pointer
  // itself, a real click on the top link (GitHub) landed on .hang's empty box
  // and started a drag instead. Only the card may catch it.
  it("lets only the card, not the 3D hang box around it, catch the pointer", () => {
    const css = read("components", "starter-pack", "StarterPack.module.css");
    const rule = (name: string) => css.match(new RegExp(`\\.${name}\\s*\\{([^}]*)\\}`))![1];
    expect(rule("hang")).toMatch(/pointer-events:\s*none/);
    expect(rule("card")).toMatch(/pointer-events:\s*auto/);
  });

  // Calming the badge anywhere on it killed every throw: the pointer is still
  // on the card when a drag is released, so CALM took over the very next step.
  // Calm only while the pointer or keyboard focus is on a link.
  it("steadies only for the links, never on entering the badge", () => {
    const hook = read("components", "starter-pack", "useStarterPackSim.ts");
    expect(hook).not.toMatch(/addEventListener\("pointerenter"/);
    expect(hook).toMatch(/CALM_TARGET/);
    for (const event of ["pointerover", "pointerout", "focusin", "focusout"]) {
      expect(hook).toContain(`addEventListener("${event}"`);
    }
    expect(read("lib", "starter-pack", "lanyard.ts")).toContain('CALM_TARGET = "[data-card-link]"');
  });
});
