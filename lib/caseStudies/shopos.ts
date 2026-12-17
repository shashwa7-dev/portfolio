import { slooshClip, spacelabClips } from "./media";
import type { TOrgStory } from "./types";

/**
 * The /work/shopos page: the intro, then one block per product. A product's
 * `id` is its anchor, and the homepage links to `#sloosh`. The case study
 * cards come from `stories.ts` through `productId`.
 */
export const shoposStory: TOrgStory = {
  org: "shopos",
  intro:
    "ShopOS is an AI workspace for e-commerce brands: agents for marketing, creative, the storefront and search, in one place. I joined as a frontend engineer and ended up owning more than the UI. I built the screens, wired them to the backend, and worked on the product problems behind them, from how new users get started to how enterprise customers pay.",
  products: [
    {
      id: "sloosh",
      name: "Sloosh",
      logo: "/images/sloosh.png",
      date: "Sep 2026",
      link: "https://sloosh.ai/",
      blurb:
        "A creator app made from ShopOS's generation tools. Run a ready-made Space, or open the full tools.",
      demo: [slooshClip],
      did: [
        {
          heading: "Frontend and design",
          items: [
            {
              term: "Home, Spaces and Creative Studio",
              text: "The new UI, built with our designer, opens on real outputs and templates rather than an empty prompt.",
            },
            {
              term: "One codebase, two apps",
              text: "Anything Sloosh-only plugs in through optional hooks, so ShopOS kept working untouched.",
            },
            {
              term: "Plans you can see",
              text: "Locked features tell you which plan opens them before you click. If the server says no, the right upgrade dialog opens, not an error.",
            },
            {
              term: "Credits and upgrades",
              text: "Low-credit banners, a welcome-credits card for new users, and a small celebration when an upgrade goes through.",
            },
          ],
        },
        {
          heading: "Product",
          items: [
            {
              term: "Nudges",
              text: "Small in-app prompts that respond to what you've done: your first Space run, credits running low, credits about to expire. They're paced so nobody gets more than a few a day, and one engine runs them for both apps.",
              link: { href: "/blogs/building-a-nudge-service", label: "How it works" },
            },
            {
              term: "Notifications",
              text: "The notification service only knew ShopOS. I made it aware of which product a user came from, so Sloosh users get Sloosh emails and alerts.",
            },
            {
              term: "Credits and trials, per app",
              text: "Free signup credits are given once per app, and someone who starts on Sloosh still gets the ShopOS trial if they sign up there later.",
            },
          ],
        },
      ],
    },
    {
      id: "spacelab",
      name: "Spacelab",
      logo: "/images/spacelab.svg",
      date: "Since Jan 2026",
      blurb:
        "A node canvas for AI content. Connect inputs, models and tools into a graph once, then run it on one product or a whole catalog. Both ShopOS and Sloosh run on it.",
      demo: spacelabClips,
      did: [
        {
          heading: "Frontend and design",
          items: [
            {
              term: "The canvas",
              text: "Drag, connect, group and run nodes, with the run playing out live and each node showing its own output.",
            },
            {
              term: "Shared runs",
              text: "A link opens a run with its outputs and its graph side by side, so anyone can see what it made and remix it.",
            },
            {
              term: "Publish as a Space",
              text: "Any canvas can become a simple form that other people run.",
            },
          ],
        },
      ],
    },
    {
      id: "shopos",
      name: "ShopOS app",
      logo: "/images/shopos.jpeg",
      date: "Since Jan 2026",
      link: "https://app.shopos.ai/",
      blurb:
        "The brand workspace, where teams chat with agents that read their store and ad data, make content and ship changes.",
      did: [
        {
          heading: "Frontend and design",
          items: [
            {
              term: "Agent chat",
              text: "Replies stream in as they're written. The message box takes slash commands and skill mentions, and it stays in sync if you have two tabs open.",
            },
            {
              term: "Enterprise catalog review",
              text: "Generate shots for a whole catalog, review them side by side, annotate and share a recap. It used to be a separate dashboard; I moved it into the app.",
            },
            {
              term: "Asset library",
              text: "One drawer for your uploads and past outputs, the same one in chat, Creative Studio and the Assets page.",
            },
            {
              term: "Frontend end-to-end tests",
              text: "Playwright tests for Spaces, the canvas and chat, run by GitHub Actions on every merge into dev.",
              link: { href: "/work/shopos/frontend-tests", label: "Case study" },
            },
          ],
        },
        {
          heading: "Product",
          items: [
            {
              term: "Shared workspace",
              text: "One subscription for an enterprise customer's many brands, from one field on the login token, checked at the top.",
              link: { href: "/work/shopos/shared-workspaces", label: "Case study" },
            },
            {
              term: "Asset sizes, measured on save",
              text: "Every image and video is saved with its width and height, so the gallery's loading tiles are the right shape.",
              link: { href: "/work/shopos/gallery-tiles", label: "Case study" },
            },
            {
              term: "Nudges",
              text: "I built the nudge engine in ShopOS first, then brought it to Sloosh: small in-app prompts that respond to what you've done, paced so they never pile up.",
              link: { href: "/blogs/building-a-nudge-service", label: "How it works" },
            },
            {
              term: "Analytics across all three apps",
              text: "PostHog events throughout ShopOS, Sloosh and Spacelab, so the team could see who finished onboarding, where people dropped off, and which Spaces actually got used. That funnel is what pointed us to Sloosh.",
            },
          ],
        },
      ],
    },
  ],
};
