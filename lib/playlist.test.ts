import { describe, expect, it } from "vitest";
import { isCover, PLAYLIST_URL } from "./playlist";

describe("the shelf's playlist", () => {
  it("links to the playlist it reads", () => {
    expect(PLAYLIST_URL).toBe("https://www.youtube.com/playlist?list=PLeu8lFTlScjk");
  });
  it("never takes a karaoke or tribute recording for the song", () => {
    expect(isCover("Singer's Edge Karaoke Stop Giving Me Advice (Originally Performed By Lyrical Lemonade & Dave, Jack Harlow) [Karaoke]")).toBe(true);
    expect(isCover("Killer Mike SCIENTISTS & ENGINEERS")).toBe(false);
  });
});
