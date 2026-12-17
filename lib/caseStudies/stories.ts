import { compares, homeCompare, spacelabClips } from "./media";
import type { TCaseStudy } from "./types";

/**
 * The five ShopOS case studies, in reading order. The copy is approved by
 * Shashwat (spec 2026-12-17-shopos-case-studies-design.md): "we" for team
 * calls, "I" for his own work, and no impact numbers. A new story also needs
 * its slug in `slugs.ts`.
 */
export const caseStudies: TCaseStudy[] = [
  {
    slug: "sloosh",
    org: "shopos",
    productId: "sloosh",
    title: "Why we made Sloosh its own product",
    kind: "Product thinking and frontend",
    date: "Sep 2026",
    notes: [],
    line: "ShopOS is an OS, and its generative side was big enough to stand on its own.",
    summary:
      "ShopOS is an operating system for brands, with many tools in one place: marketing agents, store tools and a full image and video suite. The generative side was big enough to be a product of its own, so we took it out and built Sloosh around it.",
    body: [
      { kind: "heading", text: "What we saw" },
      { kind: "text", text: "We had kept the ShopOS home simple: a mostly blank page with a chat box, like ChatGPT or Claude, and a few Spaces to try. That suits an OS, where people arrive with all kinds of jobs. But our onboarding funnel showed that most new users left right after they landed." },
      { kind: "text", text: "People who came to make an image or a video needed something to start from. It was all built already: Spaces they could run in one click, templates to riff on, and a full studio. It just wasn't on the first screen. A chat box works when you already know what to ask for, and most of them didn't yet." },
      { kind: "compare-stills", compare: homeCompare },
      { kind: "heading", text: "What made it hard" },
      { kind: "text", text: "Making it simpler couldn't mean making it weaker. ShopOS had real depth: Spacelab workflows, Creative Studio and 30+ models, and the creatives and engineers using it wanted all of that. This market is crowded too, with Higgsfield one of the big names, so an easier app with worse output wouldn't have lasted." },
      { kind: "heading", text: "What we did" },
      { kind: "text", text: "ShopOS is more of an OS than a single app, and making images and videos is one of the many things it does. We thought that part could be even better as a product of its own, so we took the whole generative side out into Sloosh, and went the other way on the first screen. Instead of a blank page and a question, Sloosh opens on a wall of real outputs, the kind of work people came to make, and every tool is named in the top bar. You can see what's possible and start from it, instead of guessing what to type. There are two ways in, with the same engine under both:" },
      {
        kind: "figure",
        figure: {
          name: "two-door-press",
          title: "One engine, two doors",
          steps: [
            "Recreate: see something you like and swap in your photo.",
            "Create your own: start in Studio, or on the Spacelab canvas.",
          ],
          choose: { hint: "Press a door on the machine", pins: [{ label: "Recreate", left: 15, foot: 18 }, { label: "Create your own", left: 82, foot: 45 }] },
          caption: "Recreate is for anyone, with no setup. Create your own is for people who want control. Same models, same workflows, same output quality.",
          alt: "One press with a drive at each end. The left end has a picture to copy and a single button; the right end has sliders, knobs and patch cables. Whichever end drives it, the same print comes out.",
        },
      },
      { kind: "text", text: "Because a Space is just a saved Spacelab workflow, the one-click result is as good as one built by hand. Nobody gets a watered-down version for picking the easy door." },
      { kind: "heading", text: "My part" },
      { kind: "text", text: "I worked with our designer on the new home, Spaces and Creative Studio, and built them. I also moved them onto packages shared with ShopOS, so ShopOS kept running unchanged while Sloosh took shape." },
      { kind: "compare", compare: compares.spaces },
      { kind: "compare", compare: compares.creativeStudio },
      { kind: "belief", text: "How I think about it: give people their choices up front. Someone who can see what's possible decides faster than someone staring at an empty box." },
    ],
  },
  {
    slug: "spacelab",
    org: "shopos",
    productId: "spacelab",
    title: "Why we built Spacelab",
    kind: "Product call",
    date: "Jan 2026",
    notes: [],
    line: "From forms built by hand to a canvas that checks a Space before it's published.",
    summary:
      "Every Space was a form someone built by hand in the admin, and small slips broke them in ways that were hard to trace. We replaced the forms with a canvas that checks a Space before it is published, so the team ships Spaces faster and the community can build its own.",
    body: [
      { kind: "heading", text: "What we saw" },
      { kind: "text", text: "Every Space in ShopOS started out as a form: upload a product photo, pick a style, get the result. Every one of those forms was built by hand. Someone on the team went into the admin side, added the fields one at a time and tied them to a generation, and the app just drew whatever it was given. It worked, but it was slow and fiddly, and only we could make Spaces. Our users could run what we gave them and nothing else." },
      { kind: "text", text: "Hand-built also meant easy to get wrong. A field set up slightly off in the admin, or a validation rule that didn't match what the app expected, and the form would break on the frontend. Those were painful to chase down. When a Space failed, it could be the generation pipeline, the run itself, or just a small slip someone made while setting up the form, and from the outside they all looked the same." },
      { kind: "heading", text: "What we did" },
      { kind: "text", text: "We swapped the hand-built forms for a canvas, the way most AI tools work now. You drop in nodes for inputs, models and tools, and connect them. The whole Space is right there in front of you as you build it, so nobody writes a form in the backend any more." },
      { kind: "text", text: "Before anything is published, the canvas checks it with the same rules the backend uses. There is one set of validation, not one on the frontend and another on the backend that can drift apart, so a form that passes on the canvas is a form the backend accepts. If something is wrong, you're told what and where while you're still building, not later as a broken form. When you publish, the canvas writes the form out as JSON (which fields, what kind, in what order), and the app renders it. When someone runs the Space, the work goes to a background job on Trigger.dev, so a long render runs on its own and doesn't depend on the page staying open. Whoever builds a Space sees a graph. Whoever runs it sees a simple form." },
      {
        kind: "figure",
        figure: {
          name: "marble-run",
          title: "How a Space gets made, and who can make one",
          steps: [
            "Whoever builds a Space sees a graph.",
            "Something's loose, and you're told where.",
            "It passes the check, so it can be published.",
            "Whoever runs it sees a simple form.",
          ],
          caption: "Before, the team added each field by hand, and mistakes showed up later as broken forms. Now anyone can build a Space, and it's checked before it's published.",
          alt: "A marble run on a pegboard. Blocks joined by pipes form a graph, with spare blocks in a tray. One pipe comes loose and turns red, and a plate says 1 loose pipe. Once it's seated the plate says Check passed, the form's three fields fill in, its button is pressed, and balls run from all three inputs to the result, where a picture appears.",
        },
      },
      { kind: "heading", text: "Why it was worth it" },
      { kind: "text", text: "Debugging got simpler first. A form that has passed the checks is put together correctly, so when a run fails, we know to look at the pipeline, not at how the form was set up." },
      { kind: "text", text: "It was also a win for both sides. We could put out curated ShopOS and Sloosh Spaces much faster. And because the canvas is the same tool for everyone, users could build their own Spaces too, publish them and share them with others. Before, Spaces only came from us. Now the community makes them as well, and shares its own ideas and ways of working. It became a two-way street." },
      { kind: "heading", text: "My part" },
      { kind: "text", text: "I was part of the call, alongside the rest of the team, and helped build the canvas UI. We got the first version done over a weekend and had it live the next day, so we could start testing it hard straight away." },
      { kind: "clips", items: spacelabClips },
      { kind: "belief", text: "How I think about it: when a team keeps doing a chore by hand, sometimes the fix is to hand the tool to everyone. Once building a Space was as easy as running one, the people using the product started adding to it." },
    ],
  },
  {
    slug: "shared-workspaces",
    org: "shopos",
    productId: "shopos",
    title: "One subscription for many brands, on ShopOS Enterprise",
    kind: "Product and system design",
    date: "Aug 2026",
    notes: ["end to end"],
    line: "One field on the login token, checked once at the top.",
    summary:
      "Enterprise customers with several brands wanted to pay once. Instead of adding projects through every service, one field on the login token marks a workspace as a payer or as sharing a payer's plan, checked once at the top.",
    body: [
      { kind: "heading", text: "The problem" },
      { kind: "text", text: "Some of our enterprise customers run several brands on ShopOS. Each brand needs its own workspace, with its own brand memory, assets and dashboard, but the customer wanted to pay once, not once per brand. The obvious answer was projects: one workspace with many projects inside it, each with its own roles." },
      { kind: "heading", text: "What made it hard" },
      { kind: "text", text: "Projects would add a new layer of identity under the workspace. Login, roles, billing, credits and every service that reads a workspace would all have to learn about it. That's weeks of changes across the backend for a handful of enterprise customers, and every change is one more place for billing to go wrong." },
      { kind: "heading", text: "What I did" },
      { kind: "text", text: "I left the workspaces alone and let them share. One workspace is the **payer**: it holds the subscription. The customer's other brands become **shared workspaces**: they use the payer's plan and credits, and every spend is still recorded against the brand that made it." },
      { kind: "text", text: "The whole link is one extra field on the login token that every request already carries. It says either \"this workspace is a payer\" or \"this workspace shares its payer's subscription\". We check it once, at the top, where a request comes in, and act on it there. Nothing further down had to change: not the asset service, the media service, Spacelab or generation." },
      { kind: "text", text: "On the frontend, a shared workspace hides the billing buttons that belong to someone else, and says where its plan comes from instead." },
      {
        kind: "figure",
        figure: {
          name: "one-card",
          title: "One card, many brands",
          steps: [
            "A brand spends, and it's recorded against that brand.",
            "Another brand spends on the same plan.",
            "Every brand has its own record, and there's one bill.",
            "The payer holds the subscription.",
          ],
          caption: "The link is one field on the login token, checked once at the top. The other way was projects: a new layer that every service down the line would have to learn.",
          alt: "One payment card in a single reader, wired to four small shops. The shops take turns to spend: each spend runs along that shop's line to the card, and the shop prints its own receipt. The card never moves.",
        },
      },
      { kind: "belief", text: "How I think about it: before building the big version, look for the smallest change that gives people what they actually asked for. Here, that was one bill, not a new layer of identity." },
    ],
  },
  {
    slug: "gallery-tiles",
    org: "shopos",
    productId: "shopos",
    title: "Getting the gallery's loading tiles the right shape",
    kind: "Product and backend",
    notes: ["end to end"],
    line: "Every asset is measured before it's saved, so the grid stopped jumping.",
    summary:
      "The gallery's loading tiles were guesses, because some generations came back without their sizes. I measured every asset before it was saved, backfilled the old ones, and the grid stopped jumping.",
    body: [
      { kind: "heading", text: "The problem" },
      { kind: "text", text: "The gallery shows everything you've generated in a masonry grid, a page at a time. While the next page loads, it shows placeholder tiles, and to draw those at the right shape we need each image or video's width and height before it arrives. Sometimes we had them and sometimes we didn't. Some generation runs on Trigger.dev sent the dimensions back and some didn't, and nothing in the backend checked or saved them. So the placeholders were guesses, and the grid jumped when the real images landed." },
      { kind: "heading", text: "What made it hard" },
      { kind: "text", text: "It looks like a small UI fix, but the gap was in the data. Fixing it properly meant touching every place an asset gets saved, across several services, plus everything already in the database." },
      { kind: "heading", text: "What I did" },
      { kind: "text", text: "I wrote a small internal Node package that reads an image or video's dimensions, using ffprobe under the hood. Before any asset is saved, whether it's a generation or an upload, we check: if it already has its width and height, we move on; if not, the package works them out and they're saved with the record." },
      {
        kind: "figure",
        figure: {
          name: "size-check",
          title: "Before an asset is saved",
          steps: [
            "Every asset is checked for its width and height first.",
            "This one has them, so it goes straight through.",
            "This one doesn't, so the package steps in.",
            "It's measured by @shop-os/media-meta, then saved with its size.",
          ],
          caption: "The check runs before every save, whether it's a generation or an upload.",
          alt: "A lane from a box marked new to one marked saved. Each picture stops at a sign that asks if it has a size. The first does, so a flag goes up and it passes the Node package without stopping. The second's size is missing, so a frame marked @shop-os/media-meta closes around it, reads 1920 by 1080 and tags it, and then it's saved.",
        },
      },
      { kind: "text", text: "For everything already in the database, I wrote a backfill script that ran in Docker and filled in the missing sizes. Now every placeholder is the shape of what's about to load." },
      {
        kind: "figure",
        figure: {
          name: "load-walls",
          title: "The same page, guessed and measured",
          steps: [
            "The next page loads. Its tiles are there before its pictures.",
            "Guessed tiles jump as the pictures land.",
            "Measured ones were already the right shape.",
          ],
          caption: "Left, how the grid used to load. Right, how it loads now.",
          alt: "Two gallery walls loading the same page. On the one marked Guessed every tile is a square with a question mark, and tiles jump and turn red as pictures of other shapes land. On the one marked Measured each tile already shows its shape, such as 4:5 or 3:2, and nothing moves.",
        },
      },
      { kind: "belief", text: "How I think about it: a grid that jumps while it loads is a small thing, but people feel it. I'd rather take the longer route through a few services and fix it at the source than cover it up in the UI." },
    ],
  },
  {
    slug: "frontend-tests",
    org: "shopos",
    productId: "shopos",
    title: "Frontend tests that run before anything reaches dev",
    kind: "Frontend end-to-end tests and CI",
    notes: ["end to end", "ShopOS and Enterprise"],
    line: "Playwright on Spaces, the canvas and chat, on every merge into dev.",
    summary:
      "Frontend end-to-end tests had sat in the backlog for a long time. Over a weekend I wrote Playwright tests for Spaces, the canvas and chat, and set GitHub Actions to run them on every merge into dev.",
    body: [
      { kind: "heading", text: "The problem" },
      { kind: "text", text: "We had no end-to-end tests for the frontend. Every merge into dev was checked by hand, if it was checked at all, so a broken prompt box or a Space that stopped running could slip through, and we'd only find out after it had landed." },
      { kind: "heading", text: "What I did" },
      { kind: "text", text: "I took it on. I wrote Playwright tests that drive the app in a real browser, through the flows people use most: running a Space, building on the Spacelab canvas, and chatting through the prompt box. A GitHub Actions workflow runs them on every merge from a feature branch into dev, for both the main ShopOS app and the enterprise side." },
      {
        kind: "figure",
        figure: {
          name: "inspection-line",
          title: "Before anything reaches dev",
          steps: [
            "A feature branch is on its way into dev.",
            "Spaces, the canvas and chat all pass, so it goes in.",
            "Another branch comes down the line.",
            "This one breaks the chat, so it's thrown out.",
          ],
          caption: "Playwright drives the app in a real browser, and GitHub Actions runs it on every merge into dev.",
          alt: "An inspection line from a box marked feature branch to one marked dev branch. A part with three marks, for Spaces, the canvas and chat, stops under three probes. When all three pass, a gate lifts and it goes into dev. The next one fails the chat probe, turns red, is pushed off the belt and drops into a bin.",
        },
      },
      { kind: "heading", text: "The tricky part" },
      { kind: "text", text: "Logging in. Clerk has a test mode, but we couldn't use it: our frontend ran against a hosted backend, not a local one, and that backend only trusts real users. So we made two dedicated test users, and the tests sign in as them." },
      { kind: "heading", text: "How it turned out" },
      { kind: "text", text: "Features went out faster, and they broke less. A change that would have broken a Space or the chat got caught before it was merged." },
      { kind: "belief", text: "How I think about it: frontend tests had sat in the backlog for a long time. I figured I could get them done, so I picked them up and finished them over a weekend." },
    ],
  },
];
