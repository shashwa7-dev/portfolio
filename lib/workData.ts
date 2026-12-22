import { StackName } from "@/components/common/StackIcon";
import type { CardTone } from "@/lib/projectCards";
import type { TPeriod } from "@/lib/tenure";

export type TProject = {
  id: string;
  slug: string;
  /** The colour of its card (`CARD_TONES`). Give neighbours in a grid different ones. */
  tone: CardTone;
  title: string;
  partners?: string[];
  shortTitle?: string;
  isActive?: boolean;
  featured?: boolean;
  description: string;
  highlights?: string[];
  thumbnail: string;
  preview?: string;
  date?: string;
  metric?: string;
  links?: {
    github?: string;
    twitter?: string;
    web?: string;
    opensea?: string;
    other?: string;
  };
  stack: { fe?: StackName[]; be?: StackName[] };
};

export type TOrganization = {
  id: string;
  slug: string;
  name: string;
  logo: string;
  role: string;
  /**
   * Structured employment period, "MM.YYYY". Omit `end` to mean present.
   *
   * This replaced a hand-typed `duration` display string. Two things fall out
   * of it: tenure can be computed rather than left for the reader to work out,
   * and the current-role test stops being `duration.includes("Present")`, which
   * was a string search standing in for a boolean.
   */
  period: TPeriod;
  /**
   * Technologies used in this engagement, shown as tags on the Experience row.
   * Keep to six or fewer: a tag row that wraps past one line stops being
   * scannable. Every entry should be supported by the org's own projects or by
   * `data/agent-memory.md`, not inferred from the role title.
   */
  skills?: string[];
  /** Engagement type — surfaced as a small pill next to the role. */
  employment?: "full-time" | "contract" | "internship";
  /** Where the work happened. Shown as a tag beside the employment type. */
  workMode?: "onsite" | "remote" | "hybrid";
  description: string;
  /** One line for the homepage Work row, under the org name. Keep it under 90 characters. */
  summary?: string;
  highlights: string[];
  /** Single canonical link — used as the org name link if `links` isn't set. */
  link?: string;
  /** Multiple labelled outbound links (e.g. landing site, app, X profile). */
  links?: {
    web?: string;
    app?: string;
    twitter?: string;
  };
  /**
   * Products built under this org, shown as an icon row on the homepage
   * Experience entry. Each needs its own square mark in /public/images.
   */
  products?: { date?: string; name: string; logo: string; link?: string }[];
  projects: TProject[];
};

export const organizations: TOrganization[] = [
  {
    id: "shopos",
    slug: "shopos",
    name: "ShopOS",
    logo: "/images/shopos.jpeg",
    role: "Frontend Engineer",
    employment: "full-time",
    period: { start: "01.2026", end: "10.2026" },
    // Each of these is documented in data/agent-memory.md's ShopOS section and
    // Tech stack list (the Next.js apps, the Spacelab node canvas on React
    // Flow, the streaming agent chat on the Vercel AI SDK).
    skills: ["React", "TypeScript", "Next.js", "React Flow", "Vercel AI SDK", "React Query"],
    workMode: "onsite",
    summary: "Built Sloosh, Spacelab and the ShopOS app.",
    description:
      "Frontend engineer at ShopOS, where he built the UI for Sloosh, Spacelab and the ShopOS app, wired it to the backend, and took on the product work behind it.",
    links: {
      web: "https://shopos.ai/",
      app: "https://sloosh.ai/",
    },
    // One line per product, led by its name, and no more: the homepage
    // Experience row shows the first three. The detail lives on /work/shopos
    // and its case studies, in lib/caseStudies/.
    highlights: [
      "Sloosh: the generative side of ShopOS, as a product of its own, opening on real work to recreate.",
      "Spacelab: a node canvas that replaced hand-built Space forms, checked before publishing, so anyone can build a Space.",
      "ShopOS: one subscription across an enterprise customer's brands, frontend tests on every merge, and nudges.",
    ],
    products: [
      { name: "Sloosh", date: "Sep 2026", logo: "/images/sloosh.png", link: "https://sloosh.ai/" },
      { name: "Spacelab", logo: "/images/spacelab.svg" },
      { name: "ShopOS", logo: "/images/shopos.jpeg", link: "https://shopos.ai/" },
    ],
    projects: [],
  },
  {
    id: "dehidden",
    slug: "dehidden",
    name: "Dehidden",
    logo: "/images/dehidden_logo.jpeg",
    role: "Frontend Developer (Web3)",
    employment: "contract",
    period: { start: "01.2022", end: "12.2025" },
    // The six most-declared entries across this org's own project `stack`
    // arrays, so every tag is backed by a shipped project rather than inferred
    // from the role title.
    skills: ["React", "TypeScript", "wagmi", "React Query", "Tailwind CSS", "Framer Motion"],
    workMode: "remote",
    summary: "Built 9 AI and Web3 frontends.",
    description:
      "Four years building AI and Web3 products at Dehidden: the PlayAI product line, NFT launches with Coinbase × Polygon, Polygon Copilot, NFT Wrapped 2022 and Dehidden Quest at Web3Conf.",
    link: "https://x.com/playAInetwork",
    highlights: [
      "Led frontend development for 9+ production Web3 applications",
      "Built real-time AI chat streaming with DeFi workflow integrations",
      "Engineered NFT platform handling 1M+ users, 100K+ claims day one",
      "Partnered with Coinbase, Polygon & Sentient on high-profile launches",
      "Created gamified onboarding engaging 2,000+ conference attendees",
    ],
    projects: [
      {
        id: "0x1",
        slug: "playai-hub",
        tone: "phiroza",
        title: "PlayAI Hub",
        shortTitle: "PlayAI Hub",
        featured: true,
        description:
          "AI × DeFi platform unifying real-time chat streaming with workflow-driven interactions. Built core UI, chat streaming, workflow-preset sessions, and mission/reward flows for x402-powered agent-ready apps.",
        highlights: [
          "Real-time AI chat streaming with WebSocket integration",
          "Workflow-preset chat sessions for automated DeFi actions",
          "Interactive mission/reward system with gamification",
          "x402-powered agent-ready architecture",
        ],
        stack: {
          fe: [
            "react",
            "typescript",
            "tailwind",
            "shadcn",
            "reactQuery",
            "wagmi",
          ],
        },
        links: {
          twitter: "https://x.com/playAInetwork/status/1979186759020757025",
          web: "https://hub.playai.network/",
        },
        isActive: true,
        preview: "/projects/playhub_preview.mp4",
        thumbnail: "/projects/project_playhub.JPG",
        date: "Jan 2026",
      },
      {
        id: "0x2",
        slug: "madrims",
        tone: "haldi",
        title: "MadRims by PlayAI",
        shortTitle: "MadRims",
        description:
          "AI-powered glasses product landing page and e-commerce ordering flow. Voice-command enabled hardware on PlayAI Network.",
        highlights: [
          "Product landing page with 3D visuals",
          "E-commerce ordering flow integration",
          "Responsive design optimized for conversions",
        ],
        stack: {
          fe: [
            "react",
            "typescript",
            "tailwind",
            "shadcn",
            "motion",
            "reactQuery",
          ],
        },
        preview: "/projects/madrims_preview.mp4",
        links: {
          web: "https://madrims.playai.network/learn-more",
        },
        isActive: true,
        thumbnail: "/projects/project_madrims.JPG",
        date: "Sep 2025",
      },
      {
        id: "0x4",
        slug: "coinbase-polygon-nft",
        tone: "neel",
        partners: ["Coinbase", "Polygon"],
        title: "Coinbase × Polygon NFT",
        shortTitle: "CB × Polygon NFT",
        featured: true,
        metric: "100K+ claims · day one",
        description:
          "High-scale NFT minting platform for user onboarding to Web3. Collaboration with Coinbase, Polygon, and partners achieving 100K+ claims on day one.",
        highlights: [
          "Engineered platform handling 1M+ users",
          "100K+ claims in first 24 hours",
          "50% increase in user retention during minting",
          "Partnership with Coinbase and Polygon teams",
        ],
        stack: {
          fe: ["react", "styledComponents", "wagmi"],
        },
        links: {
          web: "https://x.com/baseapp/status/1542327195174965248/photo/1",
          opensea:
            "https://opensea.io/item/polygon/0x61c594b34341e2f3f0db05e0d6bd30980c94df7b/1",
        },
        thumbnail: "/projects/CoinbaseNFT.jpeg",
        date: "Jun 2022",
      },
      {
        id: "0xPolygonCopilot",
        slug: "polygon-copilot",
        tone: "jamun",
        partners: ["Polygon"],
        title: "Polygon Copilot",
        shortTitle: "Polygon Copilot",
        description:
          "AI chatbot for Web3 developers using OpenAI GPT models, delivering blockchain insights within the zkEVM ecosystem.",
        highlights: [
          "GPT-powered conversational AI for developers",
          "Multi-persona sessions (Beginner/Advanced)",
          "Rich minting call-to-action components",
          "zkEVM ecosystem integration",
        ],
        stack: {
          fe: [
            "react",
            "typescript",
            "styledComponents",
            "reactQuery",
            "zustand",
            "wagmi",
          ],
        },
        links: {
          web: "https://polygon.technology/blog/introducing-copilot-your-ai-powered-guide-to-polygon-and-web3",
          other: "https://x.com/0xPolygon/status/1671504505764970498",
        },
        thumbnail: "/projects/polygon_copilot.webp",
        date: "Jun 2023",
      },
      {
        id: "0xNFTWrapped",
        slug: "nft-wrapped",
        tone: "phiroza",
        title: "NFT Wrapped 2022",
        shortTitle: "NFT Wrapped",
        metric: "250+ wraps in 24h",
        description:
          "Personalized, gamified NFT experience inspired by Spotify Wrapped. Concept to launch in 3 weeks with quests, leaderboards, and user personas.",
        highlights: [
          "250+ wraps generated within 24 hours",
          "100+ NFT mints on launch day",
          "Gamified quests and leaderboards",
          "Personalized user persona system",
        ],
        stack: {
          fe: ["react", "styledComponents", "wagmi", "motion"],
        },
        links: {
          web: "https://www.producthunt.com/products/nft-wrapped",
          opensea:
            "https://opensea.io/item/polygon/0x5be60c156c48d1ca8f141ed429080212c781bdb3/3",
        },
        thumbnail: "/projects/nft_wrapped.webp",
        date: "Dec 2022",
      },
      {
        id: "0x6",
        slug: "playai-network",
        tone: "geru",
        title: "PlayAI.network",
        shortTitle: "PlayAI Landing",
        description:
          "Marketing landing page for PlayAI, an AI-driven gaming enhancement platform with real-time assistance and personalized coaching.",
        highlights: [
          "GSAP + Framer Motion animations",
          "Interactive feature showcases",
          "Optimized for conversion",
        ],
        stack: {
          fe: ["react", "typescript", "styledComponents", "gsap", "motion"],
        },
        thumbnail: "/projects/project_playai.JPG",
        preview: "/projects/preview_playai.mp4",
        links: {
          twitter: "https://x.com/playAInetwork",
          web: "https://playai.network/",
        },
        date: "Jun 2024",
      },
      {
        id: "0x3",
        slug: "agent-experience",
        tone: "mehndi",
        title: "Agent Experience",
        shortTitle: "0xRogueAgent",
        description:
          "AI-driven agent project on Solana with $ROGUE token for mission-based experiences and governance participation.",
        highlights: [
          "Solana blockchain integration",
          "Token-gated features and governance",
          "Mission-based gamification",
        ],
        stack: {
          fe: [
            "react",
            "typescript",
            "tailwind",
            "shadcn",
            "reactQuery",
            "solana",
          ],
        },
        links: {
          web: "https://agentexperience.live/",
          other:
            "https://dexscreener.com/solana/bgzm2era3ifpkcmb4w49of3cj9ruverxzhe2pzbbp8tv",
        },
        thumbnail: "/projects/project_agent_exp.JPG",
        date: "Mar 2025",
      },
      {
        id: "0x5",
        slug: "node-explorer",
        tone: "neel",
        title: "Node Explorer",
        shortTitle: "Node Explorer",
        description:
          "Node management platform for delegating PlayAI Oasis Nodes, enabling task execution and PlayAI Coin earnings.",
        highlights: [
          "Real-time node delegation dashboard",
          "Earnings tracking and analytics",
          "Off-chain computation management",
        ],
        stack: {
          fe: ["react", "typescript", "reactQuery", "wagmi", "chakraui"],
        },
        links: {
          twitter: "https://x.com/playAInetwork",
          web: "https://nodeexplorer.playai.network/",
        },
        thumbnail: "/projects/node_explorer.jpeg",
        date: "Sep 2024",
      },
      {
        id: "0xDehiddenQuest",
        slug: "dehidden-quest",
        tone: "jamun",
        title: "Dehidden Quest × Web3Conf",
        shortTitle: "Web3Conf Quest",
        metric: "2,000+ attendees",
        description:
          "Gamified Web3 onboarding at Web3Conf India 2022. Interactive booth challenges with on-chain tasks and reward redemption.",
        highlights: [
          "2,000+ conference attendees engaged",
          "Social wallet login integration",
          "Soulbound ERC-721 NFT rewards",
          "Real-world goodies redemption system",
        ],
        stack: {
          fe: ["react", "reactQuery", "wagmi", "styledComponents", "motion"],
        },
        preview: "/projects/project_quest_preview.mp4",
        thumbnail: "/projects/project_quest.png",
        date: "Aug 2022",
      },
    ],
  },
  {
    id: "copestudio",
    slug: "copestudio",
    name: "Cope.Studio",
    logo: "/images/copestudio.jpeg",
    role: "Frontend Developer",
    employment: "internship",
    period: { start: "01.2022", end: "03.2022" },
    // The stack used on the internship's client work, as confirmed by
    // Shashwat; mirrored in the diary entry's `stack` and in
    // data/agent-memory.md's Tech stack list.
    skills: ["React", "styled-components", "Chakra UI", "SCSS"],
    workMode: "remote",
    summary: "Frontend internship on client-facing React work.",
    description: "Frontend development for Cope.Studio.",
    highlights: [
      "Contributing to client-facing frontend features and bug fixes",
      "Learning and applying React and modern web tooling",
      "Collaborating with senior developers on component architecture",
      "Supporting UI updates and responsive layout improvements",
    ],
    projects: [],
  },
];

export const getOrganization = (slug: string) =>
  organizations.find((org) => org.slug === slug);

export const getProjectFromOrg = (orgSlug: string, projectSlug: string) => {
  const org = getOrganization(orgSlug);
  return org?.projects.find((p) => p.slug === projectSlug);
};
