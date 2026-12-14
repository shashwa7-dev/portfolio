import { describe, expect, it } from "vitest";
import config from "../tailwind.config";
import { cn } from "./utils";

const sizes = Object.keys((config.theme!.extend as { fontSize: Record<string, unknown> }).fontSize);

describe("cn", () => {
  it("keeps a custom size beside a colour", () => {
    expect(cn("text-body", "text-foreground")).toBe("text-body text-foreground");
  });

  it("lets a later size replace an earlier one", () => {
    expect(cn("text-sm", "text-body")).toBe("text-body");
  });

  it("knows every font size in tailwind.config.ts as a size", () => {
    expect(sizes.length).toBeGreaterThan(0);
    for (const k of sizes) {
      expect(cn(`text-${k}`, "text-muted-foreground"), k).toBe(`text-${k} text-muted-foreground`);
      expect(cn("text-sm", `text-${k}`), k).toBe(`text-${k}`);
      expect(cn(`text-${k}`, "text-sm"), k).toBe("text-sm");
    }
  });
});
