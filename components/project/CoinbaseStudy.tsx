import Image from "next/image";
import MintFlow from "./MintFlow";
import type { CaseStudySection } from "./CaseStudy";

export const coinbaseSections: CaseStudySection[] = [
  {
    heading: "What if you don’t have a wallet?",
    body: "Coinbase and Polygon set a target of one million mints. The first screen invited people to claim a free NFT, but some of them had never used a wallet. We needed to help them get one without making everyone else sit through setup.",
    detail: (
      <figure className="mt-5 space-y-2">
        <a href="/projects/coinbase-polygon/wallet-flow.webp" target="_blank" rel="noopener noreferrer">
          <Image
            src="/projects/coinbase-polygon/wallet-flow.webp"
            alt="The existing wallet and new wallet paths meet at connection, then continue through verification, claim and delivery."
            width={1400}
            height={483}
            className="w-full rounded-lg"
          />
        </a>
        <figcaption className="text-center text-sm text-muted-foreground">
          Both paths lead back to the same verification step.
        </figcaption>
      </figure>
    ),
  },
  {
    heading: "My part in the flow",
    body: "As Dehidden’s sole frontend engineer on the project, I worked with the design team on the three-step flow and built it for desktop and mobile. I kept the artwork in view on the landing page and put questions about delivery and eligibility in an FAQ below the claim button.",
    detail: <MintFlow />,
  },
  {
    heading: "Why we chose pre-minting",
    body: "Minting each NFT on demand would have put the heaviest load on Polygon just as everyone arrived. We chose to pre-mint the collection. That moved work ahead of launch, but we still had to verify each claim and transfer the NFT to the right wallet.",
  },
  {
    heading: "Campaign results",
    body: "Coinbase reported more than 100,000 claims in one day. By the end of the campaign, 1,205,744 wallets had connected and 1,202,555 NFTs had been minted.",
    detail: (
      <p className="text-sm leading-relaxed text-muted-foreground">
        Flow diagram, screens and{" "}
        <a className="underline underline-offset-4" href="/projects/coinbase-polygon/metrics.webp" target="_blank" rel="noopener noreferrer">
          campaign figures
        </a>{" "}
        from Ruchit Shah’s <cite>Polygon × Coinbase NFT</cite> design case study.
      </p>
    ),
  },
  {
    heading: "A note from Coinbase",
    body: "On July 28, 2022, Coinbase’s business development team sent this letter to the teams at Polygon, Dehidden, Cope and eDAO.",
    detail: (
      <figure className="space-y-2 pt-2">
        <a
          className="block cursor-zoom-in rounded-2xl border border-border-strong bg-muted p-2 shadow-sm transition-colors hover:border-subtle sm:p-3"
          href="/projects/coinbase-polygon/coinbase-letter.webp"
          target="_blank"
          rel="noopener noreferrer"
        >
          <Image
            src="/projects/coinbase-polygon/coinbase-letter.webp"
            alt="Jim Migdal thanks the partner teams for overcoming launch blockers and celebrates over 100,000 claims in one day. Open the full-size letter."
            width={1400}
            height={1815}
            unoptimized
            className="h-auto w-full rounded-md shadow-sm ring-1 ring-black/10"
          />
        </a>
        <figcaption className="text-center text-sm text-muted-foreground">
          Jim Migdal, Head of Business Development at Coinbase
        </figcaption>
      </figure>
    ),
  },
];
