import { partnerImages } from "./clients";
import { organizations } from "./workData";

/**
 * Proof points, shared by the homepage hero (`heroStats`), the OG card and the
 * markdown homepage.
 *
 * These lived inside the old hero component until the share card started
 * quoting them too. A second hand-typed copy in the OG route would have been a
 * copy that drifts: the hero is edited when positioning changes and the card is
 * not, so within a release or two a shared link would be advertising numbers
 * the site no longer claims. Per CLAUDE.md, a fact about Shashwat gets one
 * home, and `data/agent-memory.md` mirrors this list for the chat assistant.
 */
export type Stat = {
  n: string;
  c: string;
  /** What backs the number, resolved against the data by `lib/homepage/evidence.ts`. */
  evidence?:
    | { kind: "project"; org: string; slug: string }
    | { kind: "ships" }
    | { kind: "span" };
  /** Brand logos anchoring the number — small overlapping avatars below the stat. */
  orgs?: { name: string; img: string }[];
};

const NFT_PARTNERS = partnerImages(
  organizations.flatMap(o => o.projects).find(p => p.slug === "coinbase-polygon-nft")?.partners,
);

// Order matters: the OG card quotes the first three. 12+ is the nine
// Dehidden projects plus ShopOS's three products (Sloosh, Spacelab, the ShopOS
// app). 30+ is Spacelab's model catalog. "100K day-one mints" was dropped for
// it: it was the second stat from the same launch as 1M+, and the band had
// nothing from the current role.
export const stats: Stat[] = [
  { n: "1M+", c: "users reached", orgs: NFT_PARTNERS },
  {
    n: "12+",
    c: "products shipped",
    orgs: [
      { name: "ShopOS", img: "/images/shopos.jpeg" },
      { name: "Dehidden", img: "/images/dehidden_logo.jpeg" },
    ],
  },
  {
    n: "30+",
    c: "AI models shipped",
    orgs: [
      { name: "Sloosh", img: "/images/sloosh.png" },
      { name: "Spacelab", img: "/images/spacelab.svg" },
    ],
  },
  { n: "5+ yrs", c: "building web apps" },
];

/**
 * The hero's stats, in order, with their intro labels (the long wording
 * stays in `stats` for the OG card and the markdown route). Leaves out the Spacelab model count (the OG card
 * still quotes it). Each carries the evidence the homepage spotlights.
 */
export type HeroStat = Stat & { evidence: NonNullable<Stat["evidence"]> };

export const heroStats: HeroStat[] = [
  {
    ...stats[0],
    c: "Users reached",
    evidence: { kind: "project", org: "dehidden", slug: "coinbase-polygon-nft" },
  },
  { ...stats[1], c: "Products shipped", evidence: { kind: "ships" } },
  { ...stats[3], n: "5+", c: "Years of experience", evidence: { kind: "span" } },
];
