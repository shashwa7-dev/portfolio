/** The six ready colours, light enough to read the closing words on. */
export const PAINTS = [
  { name: "Yellow", colour: "#f4b400" },
  { name: "Orange", colour: "#ec7f45" },
  { name: "Green", colour: "#93a653" },
  { name: "Blue", colour: "#74a9cf" },
  { name: "Pink", colour: "#ee9bb0" },
  { name: "White", colour: "#ffffff" },
] as const;

/** What the visitor's own bucket starts from. */
export const OWN_START = "#7a55c7";

export type TPaintMode = "brush" | "throw";
