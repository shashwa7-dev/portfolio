import { afterEach, describe, expect, it, vi } from "vitest";
import { writeClipboard } from "./clipboard";

afterEach(() => vi.unstubAllGlobals());

describe("writeClipboard", () => {
  it("resolves true when writeText resolves", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal("navigator", { clipboard: { writeText } });
    await expect(writeClipboard("hi")).resolves.toBe(true);
    expect(writeText).toHaveBeenCalledWith("hi");
  });

  it("resolves false when writeText rejects", async () => {
    vi.stubGlobal("navigator", { clipboard: { writeText: vi.fn().mockRejectedValue(new Error("denied")) } });
    await expect(writeClipboard("hi")).resolves.toBe(false);
  });

  it("resolves false when writeText throws synchronously", async () => {
    vi.stubGlobal("navigator", {
      clipboard: {
        writeText: () => {
          throw new Error("insecure");
        },
      },
    });
    await expect(writeClipboard("hi")).resolves.toBe(false);
  });

  it("resolves false with no clipboard", async () => {
    vi.stubGlobal("navigator", {});
    await expect(writeClipboard("hi")).resolves.toBe(false);
    vi.stubGlobal("navigator", { clipboard: {} });
    await expect(writeClipboard("hi")).resolves.toBe(false);
  });

  it("resolves false with no navigator", async () => {
    vi.stubGlobal("navigator", undefined);
    await expect(writeClipboard("hi")).resolves.toBe(false);
  });
});
