import type { TClip, TCompare, TProductTag, TStillCompare, TVideo } from "./types";

/**
 * The case studies' own videos are on Cloudinary. `version` is the upload's
 * own number, so a replaced file gets a new URL instead of a stale cache. The
 * stills are committed files, so next/image can size them and load them
 * lazily; re-make one with ffmpeg when its video changes.
 */
const video = (version: number, name: string, width: number, height: number): TVideo => ({
  src: `https://res.cloudinary.com/nw0ikgyw/video/upload/v${version}/${name}.mp4`,
  poster: `/work/shopos/posters/${name}.jpg`,
  width,
  height,
});

const shopos: TProductTag = { label: "ShopOS", logo: "/images/shopos.jpeg", screen: "light" };
const sloosh: TProductTag = { label: "Sloosh", logo: "/images/sloosh.png", screen: "dark" };

export const compares: { spaces: TCompare; creativeStudio: TCompare } = {
  spaces: {
    title: "Spaces",
    left: { ...shopos, video: video(1797500944, "shopos_space_trimmed", 1720, 1080) },
    right: { ...sloosh, video: video(1797500528, "sloosh_spaces", 1720, 1080) },
    caption: "Spaces in ShopOS, and in Sloosh. Drag to compare.",
  },
  creativeStudio: {
    title: "Creative Studio",
    left: { ...shopos, video: video(1797500773, "shopos_creative_studio", 1888, 1080) },
    right: { ...sloosh, video: video(1797500419, "sloosh_creative_studio_short", 1888, 1080) },
    caption: "Creative Studio in ShopOS, and in Sloosh.",
  },
};

/** The walkthrough the homepage shows, served from this site. */
export const slooshClip: TClip = {
  video: {
    src: "/projects/sloosh-preview.mp4",
    poster: "/projects/sloosh-preview.jpg",
    width: 832,
    height: 540,
  },
  label: "Sloosh walkthrough",
  caption: "A walk through the Sloosh home.",
};

export const spacelabClips: [TClip, TClip] = [
  {
    video: video(1797500356, "spacelab_execution", 1720, 1080),
    label: "Execution",
    caption: "A pipeline running, node by node.",
  },
  {
    video: video(1797500416, "spacelab_walkthrough", 1720, 1080),
    label: "Walkthrough",
    caption: "Building a graph.",
  },
];

/** Both cut to one shape, so the slider crops neither. */
export const homeCompare: TStillCompare = {
  title: "Home",
  left: {
    ...shopos,
    still: {
      src: "/work/shopos/home-shopos.jpg",
      alt: "The ShopOS home: a greeting, a chat box and an icon-only sidebar on a mostly blank page",
      width: 1446,
      height: 889,
    },
  },
  right: {
    ...sloosh,
    still: {
      src: "/work/shopos/home-sloosh.jpg",
      alt: "The Sloosh home: a wall of example outputs, each with a Recreate button, and a prompt bar that opens in Studio",
      width: 1600,
      height: 984,
    },
  },
  caption:
    "Before, the ShopOS home: a simple, open page with a greeting and a chat box. After, the Sloosh home: real outputs to recreate, and a prompt bar for your own idea.",
};
