import { partnerImages } from "./clients";
import { organizations } from "./workData";

/** Shared proof points for the homepage hero and Markdown homepage. */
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

// The first two entries also supply heroStats. The 12+ count includes nine
// Dehidden projects and three ShopOS products.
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

/** The hero uses shorter captions and adds evidence for each number. */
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
