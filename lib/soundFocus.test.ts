import { expect, it, vi } from "vitest";
import { releaseSound, soundTaken, takeSound } from "./soundFocus";

it("stops the previous owner when another takes the sound", () => {
  // Stopping releases, as both players do: it must not drop the new owner's hold.
  const stopDock = vi.fn(() => releaseSound("dock"));
  const stopTimeline = vi.fn();
  takeSound("dock", stopDock);
  expect(soundTaken("timeline")).toBe(true);
  takeSound("timeline", stopTimeline);
  expect(stopDock).toHaveBeenCalledOnce();
  expect(soundTaken("timeline")).toBe(false);
  expect(soundTaken("dock")).toBe(true);
  takeSound("timeline", stopTimeline);
  expect(stopTimeline).not.toHaveBeenCalled();
  releaseSound("timeline");
  expect(soundTaken("dock")).toBe(false);
});
