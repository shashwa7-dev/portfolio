# ShopOS Case Studies Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn `/work/shopos` from a product tour into three product blocks with case-study cards, and give each of the five case studies its own page at `/work/shopos/<slug>`.

**Architecture:** All copy is typed data in `lib/caseStudies/`, one record per story, whose body is a list of blocks. One renderer turns the blocks into `.prose` HTML and one serializer turns them into markdown, so the page, the org card and the agent rendition read the same text. The pages reuse the existing `app/work/[org]/[project]` route. Video lives in three small client components built on one playback hook.

**Tech Stack:** Next.js 16 App Router, React 19, TypeScript, Tailwind 4, Vitest 2 (node environment), Phosphor icons.

**Spec:** `docs/superpowers/specs/2026-12-17-shopos-case-studies-design.md`. Read it, then open both reference pages:
- **LAYOUT** = `docs/superpowers/reference/2026-12-17-shopos-case-studies.html`
- **COPY** = `docs/superpowers/reference/2026-12-17-shopos-case-study-stories.html`

## Global Constraints

- Copy is verbatim from COPY (stories, lists) and LAYOUT (card summaries). Drop only the mockup's notes, `● confirm` markers, `Illustration (rough):` and placeholder slots.
- No em-dashes in any copy. No impact numbers. Higgsfield is named once, in the Sloosh story.
- ShopOS's role stays "Frontend Engineer". No change to Dehidden's or any other org's page.
- Case study bodies render inside `.prose`; add no spacing utilities to its direct children.
- Motion values come from tokens (`duration-fast`, `ease-out`, ...), never literals. Type sizes come from the scale, never `text-[Npx]`.
- Icons only from `@phosphor-icons/react/ssr`.
- Next 16 differs from older versions: read the relevant guide in `node_modules/next/dist/docs/` before writing route code.
- No browser automation: Shashwat checks the pages visually himself.
- Gate for every task: `npm run lint`, `npm test`, `npm run build`, `./scripts/verify-simplification.sh`, all exit 0. Build and tests can run at the same time.
- **Ask Shashwat once before the first commit.** After a yes, commit at the end of each task. Never push without asking.

## Video links (settled 2026-12-17)

Shashwat replaced the first ImageKit links with Cloudinary ones. Each URL carries its upload's version number, and `lib/caseStudies/media.ts` is the only file that holds them. The ShopOS Spaces clip is now `shopos_space_trimmed`.

Changed after the build, the same day: the Sloosh block on `/work/shopos` shows the homepage's walkthrough clip (`slooshClip`) instead of the comparison, so `TProductStory.demo` is now a plain `TClip[]`. Where Tasks 1 and 4 below say otherwise, this wins.

## Review Focus

1. **A phone reader scrolls with a finger that lands on the comparison slider:** the page must scroll, not just move the handle. (Task 2)
2. **Reduced motion, no JavaScript, or a slow connection:** a still frame shows, nothing autoplays, and no video bytes load until it plays. (Task 2)
3. **An agent sends `Accept: text/markdown` to a page with no markdown version** (a Dehidden project, or `/work/shopos/markdown` itself): it gets the normal response, not a 404. (Task 5)
4. **Old deep links:** the homepage's `/work/shopos#sloosh`, and `#spacelab` and `#shopos`, still land on their product. (Tasks 1 and 4)
5. **A mistyped case study URL** gives a real 404 status, and no case study slug can shadow a project or the `markdown` route. (Tasks 1 and 3)

## Sessions

Each chunk fits one session. Stop at each checkpoint, update `docs/shopos-case-studies-handoff.md` (what is done, the commands that verified it, the next task), and tell Shashwat.

| Session | Tasks |
|---|---|
| A | 0 setup, 1 data, 2 video components |
| B | 3 case study pages, 4 org page |
| C | 5 markdown for agents, 6 site-wide sync |

## File map

| File | Responsibility |
|---|---|
| `lib/caseStudies/types.ts` | Every type below |
| `lib/caseStudies/slugs.ts` | The slugs per org, and nothing else (the proxy imports it) |
| `lib/caseStudies/media.ts` | Videos, comparisons, clips, screenshots |
| `lib/caseStudies/stories.ts` | The five stories |
| `lib/caseStudies/shopos.ts` | The org page: intro, products, "What I did" lists |
| `lib/caseStudies/index.ts` | Lookups |
| `lib/caseStudies/text.ts` | `splitStrong`, `nudge` |
| `lib/caseStudies/markdown.ts` | Markdown renditions |
| `components/case-study/*` | Rendering: video pieces, `StudyBody`, `StudyPage`, `ProductBlock` |

Decision, typed data over MDX: the same text feeds a page, a card and a markdown route, and Vitest here only runs `lib/**/*.test.ts`.

---

### Task 0: Workspace

- [ ] **Step 1: Make a worktree off master**

Use superpowers:using-git-worktrees. If it falls back to git, run from the main checkout:

```bash
git fetch origin
git worktree add ../.portfolio-shopos-case-studies -b feat/shopos-case-studies origin/master
```

- [ ] **Step 2: Copy in this work's untracked files** (they exist only in the main checkout)

```bash
SRC=/Users/shashwa7/Desktop/personal/portfolio; cd ../.portfolio-shopos-case-studies
mkdir -p public/work docs/superpowers/reference
cp -R "$SRC/public/work/shopos" public/work/
cp "$SRC"/docs/superpowers/reference/2026-12-17-*.html docs/superpowers/reference/
cp "$SRC/docs/superpowers/specs/2026-12-17-shopos-case-studies-design.md" docs/superpowers/specs/
cp "$SRC/docs/superpowers/plans/2026-12-17-shopos-case-studies.md" docs/superpowers/plans/
cp "$SRC/docs/shopos-case-studies-handoff.md" docs/
printf '\n# Brainstorm companion mockups\n.superpowers/\n' >> .gitignore
```

Leave every other uncommitted file in the main checkout alone; it belongs to other work.

- [ ] **Step 3: Install and check the baseline**

Run: `npm ci`, then the gate. Expected: all pass. If something fails here, report it before changing anything.

---

### Task 1: The case study data

**Files:**
- Create: `lib/caseStudies/{types,slugs,media,stories,shopos,index,text}.ts`
- Create: `public/work/shopos/posters/*.jpg` (six stills)
- Test: `lib/caseStudies/data.test.ts`, `lib/caseStudies/text.test.ts`

**Interfaces:**
- Consumes: `getOrganization`, `organizations` from `@/lib/workData`.
- Produces, in `types.ts`:

```ts
export type TVideo = { src: string; poster: string; width: number; height: number };
export type TClip = { video: TVideo; label: string; caption: string };
export type TCompare = {
  title: string;
  left: { label: string; video: TVideo };
  right: { label: string; video: TVideo };
  caption: string;
};
export type TShot = { src: string; alt: string; width: number; height: number; caption: string };
export type TSide = { label: string; text: string };

export type TStudyBlock =
  | { kind: "heading"; text: string }
  | { kind: "text"; text: string } // `**word**` is strong; no other markup
  | { kind: "shots"; items: [TShot, TShot] }
  | { kind: "clips"; items: [TClip, TClip] }
  | { kind: "compare"; compare: TCompare }
  | { kind: "diagram"; title: string; sides: [TSide, TSide]; shared?: string }
  | { kind: "belief"; text: string };

export type TCaseStudy = {
  slug: string;
  org: string;
  productId: string;
  title: string;
  /** "Product thinking and frontend" */
  kind: string;
  date?: string;
  /** Facts after the date: "end to end", "ShopOS and Enterprise" */
  notes: string[];
  /** The card's text on the org page and the lede on the story's own page. */
  summary: string;
  body: TStudyBlock[];
};

export type TWorkItem = {
  term: string; // no trailing full stop; the renderer adds it
  text: string;
  link?: { href: string; label: "Case study" | "How it works" };
};
export type TProductStory = {
  id: string; // also the anchor on the org page
  name: string;
  logo: string;
  date: string;
  link?: string;
  blurb: string;
  demo?: { kind: "compare"; compare: TCompare } | { kind: "clips"; items: [TClip, TClip] };
  did: { heading: "Frontend and design" | "Product"; items: TWorkItem[] }[];
};
export type TOrgStory = { org: string; intro: string; products: TProductStory[] };
```

- Produces, as functions and constants:
  - `slugs.ts`: `CASE_STUDY_SLUGS: Record<string, readonly string[]>`
  - `media.ts`: `compares: { spaces: TCompare; creativeStudio: TCompare }`, `spacelabClips: [TClip, TClip]`, `homeShots: [TShot, TShot]`
  - `stories.ts`: `caseStudies: TCaseStudy[]`
  - `shopos.ts`: `shoposStory: TOrgStory`
  - `index.ts`: `getOrgStory(org: string): TOrgStory | undefined`, `getCaseStudy(org: string, slug: string): TCaseStudy | undefined`, `studiesFor(org: string, productId: string): TCaseStudy[]`, `nextCaseStudy(study: TCaseStudy): TCaseStudy` (wraps from last to first), and re-exports `caseStudies`
  - `text.ts`: `splitStrong(text: string): { text: string; strong: boolean }[]`, `nudge(at: number, key: string): number | null`

Files in `lib/caseStudies/` import each other by relative path, so a plain `tsx` script can load them.

- [ ] **Step 1: Write the failing tests**

`lib/caseStudies/text.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { nudge, splitStrong } from "./text";

describe("splitStrong", () => {
  it("returns plain text as one run", () => {
    expect(splitStrong("Pay once.")).toEqual([{ text: "Pay once.", strong: false }]);
  });
  it("marks **runs** and drops the asterisks", () => {
    expect(splitStrong("the **payer**: it")).toEqual([
      { text: "the ", strong: false },
      { text: "payer", strong: true },
      { text: ": it", strong: false },
    ]);
  });
});

describe("nudge, the slider's arrow keys", () => {
  it("moves 5 points and stays within 0 to 100", () => {
    expect(nudge(50, "ArrowRight")).toBe(55);
    expect(nudge(50, "ArrowUp")).toBe(55);
    expect(nudge(50, "ArrowLeft")).toBe(45);
    expect(nudge(50, "ArrowDown")).toBe(45);
    expect(nudge(98, "ArrowRight")).toBe(100);
    expect(nudge(2, "ArrowLeft")).toBe(0);
  });
  it("leaves every other key to the browser", () => {
    for (const key of ["Home", "End", "Tab", "a"]) expect(nudge(50, key)).toBeNull();
  });
});
```

`lib/caseStudies/data.test.ts`:

```ts
import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { organizations } from "@/lib/workData";
import { caseStudies, getCaseStudy, getOrgStory, nextCaseStudy, studiesFor } from "./index";
import { compares, homeShots, spacelabClips } from "./media";
import { CASE_STUDY_SLUGS } from "./slugs";

const story = getOrgStory("shopos")!;
const everything = JSON.stringify([caseStudies, story]);

describe("the ShopOS case studies", () => {
  it("has the five stories in order, under the approved titles", () => {
    expect(caseStudies.map((s) => [s.productId, s.slug, s.title])).toEqual([
      ["sloosh", "sloosh", "Why we pulled Sloosh out of ShopOS"],
      ["spacelab", "spacelab", "Why we built Spacelab"],
      ["shopos", "shared-workspaces", "One subscription for many brands, on ShopOS Enterprise"],
      ["shopos", "gallery-tiles", "Getting the gallery's loading tiles the right shape"],
      ["shopos", "frontend-tests", "Frontend tests that run before anything reaches dev"],
    ]);
  });
  it("keeps the proxy's slug list equal to the stories", () => {
    expect(CASE_STUDY_SLUGS).toEqual({ shopos: caseStudies.map((s) => s.slug) });
  });
  it("never shadows a project or the markdown route", () => {
    for (const s of caseStudies) {
      const org = organizations.find((o) => o.slug === s.org)!;
      expect([...org.projects.map((p) => p.slug), "markdown"]).not.toContain(s.slug);
    }
  });
  it("opens every story on a heading and closes it on how he thinks about it", () => {
    for (const s of caseStudies) {
      expect(s.body[0].kind, s.slug).toBe("heading");
      const last = s.body.at(-1)!;
      expect(last.kind, s.slug).toBe("belief");
      expect(last.kind === "belief" && last.text, s.slug).toMatch(/^How I think about it: /);
    }
  });
  it("links each story to the next, and the last back to the first", () => {
    expect(caseStudies.map((s) => nextCaseStudy(s).slug)).toEqual([
      "spacelab", "shared-workspaces", "gallery-tiles", "frontend-tests", "sloosh",
    ]);
  });
  it("finds a story by org and slug only", () => {
    expect(getCaseStudy("shopos", "sloosh")?.title).toBe("Why we pulled Sloosh out of ShopOS");
    expect(getCaseStudy("dehidden", "sloosh")).toBeUndefined();
    expect(getCaseStudy("shopos", "nope")).toBeUndefined();
    expect(getOrgStory("dehidden")).toBeUndefined();
  });
});

describe("the ShopOS org page", () => {
  it("keeps the anchors older links point at, in order", () => {
    expect(story.products.map((p) => p.id)).toEqual(["sloosh", "spacelab", "shopos"]);
  });
  it("gives every product its case studies", () => {
    expect(story.products.map((p) => studiesFor("shopos", p.id).length)).toEqual([1, 1, 3]);
  });
  it("links list items only to pages that exist", () => {
    const links = story.products.flatMap((p) => p.did.flatMap((d) => d.items.flatMap((i) => (i.link ? [i.link] : []))));
    expect(links.map((l) => l.href)).toEqual([
      "/blogs/building-a-nudge-service",
      "/work/shopos/frontend-tests",
      "/work/shopos/shared-workspaces",
      "/work/shopos/gallery-tiles",
      "/blogs/building-a-nudge-service",
    ]);
    expect(existsSync("app/blogs/posts/building-a-nudge-service.mdx")).toBe(true);
  });
});

describe("copy rules", () => {
  it("has no em-dash and no mockup leftovers", () => {
    for (const bad of ["\u2014", "confirm", "Illustration", "(rough)"]) expect(everything).not.toContain(bad);
  });
  it("names Higgsfield once and none of the customer brands", () => {
    expect(everything.match(/Higgsfield/g)).toHaveLength(1);
    expect(everything).not.toMatch(/Celio|Bear House|Holy Drip/);
  });
});

describe("media", () => {
  const videos = [
    ...Object.values(compares).flatMap((c) => [c.left.video, c.right.video]),
    ...spacelabClips.map((c) => c.video),
  ];
  it("has a committed still for each of the six videos", () => {
    expect(new Set(videos.map((v) => v.src)).size).toBe(6);
    for (const v of videos) {
      expect(v.src).toMatch(/^https:\/\/res\.cloudinary\.com\/nw0ikgyw\/video\/upload\/v\d+\/[a-z_]+\.mp4$/);
      expect(existsSync(`public${v.poster}`), v.poster).toBe(true);
    }
  });
  it("puts ShopOS on the left and Sloosh on the right, at one shape", () => {
    for (const c of Object.values(compares)) {
      expect([c.left.label, c.right.label]).toEqual(["ShopOS", "Sloosh"]);
      expect([c.left.video.width, c.left.video.height]).toEqual([c.right.video.width, c.right.video.height]);
    }
  });
  it("has both home screenshots", () => {
    for (const s of homeShots) expect(existsSync(`public${s.src}`), s.src).toBe(true);
  });
});
```

- [ ] **Step 2: Run them and see them fail**

Run: `npx vitest run lib/caseStudies`. Expected: FAIL, cannot resolve `./index` and `./text`.

- [ ] **Step 3: Make the stills** (committed files, so `next/image` can size them and load them lazily)

`spacelab_execution` uses second 15 because its first seconds are a blurred zoom; the rest use second 1.

```bash
mkdir -p public/work/shopos/posters
for v in 1797500944/shopos_space_trimmed 1797500528/sloosh_spaces 1797500773/shopos_creative_studio 1797500419/sloosh_creative_studio_short 1797500356/spacelab_execution 1797500416/spacelab_walkthrough; do
  n=${v#*/}; t=1; [ "$n" = spacelab_execution ] && t=15
  ffmpeg -nostdin -loglevel error -y -ss $t -i "https://res.cloudinary.com/nw0ikgyw/video/upload/v$v.mp4" -frames:v 1 -vf scale=1280:-2 -q:v 4 "public/work/shopos/posters/$n.jpg" &
done; wait; ls -l public/work/shopos/posters
```

Expected: six files of roughly 40 to 120 KB.

- [ ] **Step 4: Write `types.ts`, `slugs.ts`, `text.ts`, `media.ts`**

`media.ts` values:

| Export | Videos (size) | Labels and caption |
|---|---|---|
| `compares.spaces` | `shopos_space_trimmed`, `sloosh_spaces` (1720x1080) | title `Spaces`; "Spaces in ShopOS, and in Sloosh. Drag to compare." |
| `compares.creativeStudio` | `shopos_creative_studio`, `sloosh_creative_studio_short` (1888x1080) | title `Creative Studio`; "Creative Studio in ShopOS, and in Sloosh." |
| `spacelabClips` | `spacelab_execution`, `spacelab_walkthrough` (1720x1080) | `Execution`, "A pipeline running, node by node."; `Walkthrough`, "Building a graph." |
| `homeShots` | `home-shopos.jpg` (1600x900), `home-sloosh.jpg` (1600x1040) | alt text and captions from COPY |

- [ ] **Step 5: Write `stories.ts`** from COPY

Each `<div class="cs">` is one story. Map `.lbl` to `heading`, `<p>` to `text`, `.two` with images to `shots`, `.slot.cmp` plus its caption to `compare`, `.diag` to `diagram`, `.belief` to `belief`, in page order. Story 3's two `<b>` words become `**payer**` and `**shared workspaces**`. Summaries come from the cards in LAYOUT. What the pages do not settle:

| Slug | `kind` | `date` | `notes` |
|---|---|---|---|
| `sloosh` | Product thinking and frontend | Sep 2026 | none |
| `spacelab` | Product call | Jan 2026 | none |
| `shared-workspaces` | Product and system design | Aug 2026 | end to end |
| `gallery-tiles` | Product and backend | none | end to end |
| `frontend-tests` | Frontend end-to-end tests and CI | none | end to end; ShopOS and Enterprise |

- Diagram titles, capitalised because they now stand alone: "One engine, two doors" (`shared`: "same models · same workflows · same output quality"), "How a Space gets made, and who can make one", "Two ways to get there", "Before an asset is saved".
- Spacelab: the spec puts its two clips in the story but COPY shows them only on the org page. Add a `clips` block after the "My part" paragraph and before the belief, where the Sloosh story has its videos.

- [ ] **Step 6: Write `shopos.ts` and `index.ts`**

Intro, blurbs and lists from COPY. Products:

| `id` | `name` | `logo` | `date` | `link` | `demo` |
|---|---|---|---|---|---|
| `sloosh` | Sloosh | `/images/sloosh.png` | Sep 2026 | `https://sloosh.ai/` | `compares.spaces` |
| `spacelab` | Spacelab | `/images/spacelab.svg` | Since Jan 2026 | none | `spacelabClips` |
| `shopos` | ShopOS app | `/images/shopos.jpeg` | Since Jan 2026 | `https://app.shopos.ai/` | none |

- [ ] **Step 7: Run the tests**

Run: `npx vitest run lib/caseStudies`. Expected: PASS.

- [ ] **Step 8: Check the copy is verbatim** with a throwaway script (`.cache/` is git-ignored)

Save as `.cache/check-copy.ts`, run `npx tsx .cache/check-copy.ts`:

```ts
import { readFileSync } from "node:fs";
import { caseStudies } from "../lib/caseStudies/stories";
import { shoposStory } from "../lib/caseStudies/shopos";

const read = (f: string) => readFileSync(`docs/superpowers/reference/2026-12-17-shopos-${f}.html`, "utf8");
const flat = (s: string) =>
  s.replace(/<span class="q">.*?<\/span>|<a class="more">.*?<\/a>/g, "").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
const all = (html: string, re: RegExp) => [...html.matchAll(re)].map((m) => flat(m[1]));
const copy = read("case-study-stories");
const want = [
  ...all(copy, /<p\b[^>]*>(.*?)<\/p>/gs),
  ...all(copy, /<li>(.*?)<\/li>/gs),
  ...all(copy, /<div class="door">(.*?)<\/div>/gs),
  ...all(copy, /<div class="lbl">(.*?)<\/div>/gs),
  ...all(copy, /<h3>(.*?)<\/h3>/gs),
  ...all(read("case-studies"), /<a class="card".*?<\/b><span>(.*?)<\/span>/gs),
];

const have = new Set<string>();
const walk = (v: unknown): void => {
  if (typeof v === "string") have.add(v.replaceAll("**", ""));
  else if (Array.isArray(v)) v.forEach(walk);
  else if (v && typeof v === "object") {
    const o = v as Record<string, unknown>;
    if (typeof o.term === "string") have.add(`${o.term}. ${o.text}`);
    if (typeof o.label === "string" && typeof o.text === "string") have.add(`${o.label}${o.text}`);
    Object.values(o).forEach(walk);
  }
};
walk([caseStudies, shoposStory]);
const missing = want.filter((w) => !have.has(w));
console.log(`${want.length - missing.length} of ${want.length} found`);
missing.forEach((m) => console.log("MISSING:", m));
```

Expected: `94 of 94 found`. Fix the data, not the script, for anything missing.

- [ ] **Step 9: Run the gate and commit**

```bash
git add .gitignore lib/caseStudies public/work/shopos docs/superpowers/specs/2026-12-17-shopos-case-studies-design.md docs/superpowers/plans/2026-12-17-shopos-case-studies.md docs/superpowers/reference/2026-12-17-shopos-case-stud*.html docs/shopos-case-studies-handoff.md
git commit -m "Add the ShopOS case study content and media"
```

---

### Task 2: The video components

**Files:**
- Create: `components/case-study/{useVideoLoop.ts,LoopVideo.tsx,VideoToggle.tsx,DemoVideo.tsx,CompareSlider.tsx}`
- Test: `lib/caseStudies/video.test.ts`

**Interfaces:**
- Consumes: `TVideo`, `TClip`, `TCompare`; `nudge` from `@/lib/caseStudies/text`; `compares`, `spacelabClips`.
- Produces:
  - `useVideoLoop<T extends HTMLElement>(): { frameRef: RefObject<T | null>; playing: boolean; toggle: () => void }`
  - `LoopVideo({ video }: { video: TVideo })`: the still with the video over it, filling a positioned parent
  - `VideoToggle({ playing, onToggle, label }: { playing: boolean; onToggle: () => void; label: string })`
  - `DemoVideo({ clip }: { clip: TClip })` and `CompareSlider({ compare }: { compare: TCompare })`: default exports, client components, each a `<figure>`

- [ ] **Step 1: Write the failing test**

```ts
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import CompareSlider from "@/components/case-study/CompareSlider";
import DemoVideo from "@/components/case-study/DemoVideo";
import { compares, spacelabClips } from "./media";

const slider = renderToStaticMarkup(createElement(CompareSlider, { compare: compares.spaces }));
const demo = renderToStaticMarkup(createElement(DemoVideo, { clip: spacelabClips[0] }));
const tags = (html: string, name: string) => html.match(new RegExp(`<${name}\\b[^>]*>`, "g")) ?? [];

describe("before it plays (reduced motion, no JavaScript, slow network)", () => {
  it.each([["slider", slider, 2], ["demo", demo, 1]] as const)("%s shows lazy stills and loads no video", (_n, html, count) => {
    expect(tags(html, "video")).toHaveLength(count);
    for (const v of tags(html, "video")) {
      expect(v).toContain('preload="none"');
      expect(v).toContain("loop");
      expect(v).toContain("muted");
      expect(v).toContain("playsInline");
      expect(v).not.toContain("autoplay");
      expect(v).not.toContain("poster"); // a poster attribute downloads at once
    }
    expect(tags(html, "img").filter((i) => i.includes('loading="lazy"'))).toHaveLength(count);
  });
  it("offers a play button by name", () => {
    expect(demo).toContain('aria-label="Play Execution"');
    expect(slider).toContain('aria-label="Play Spaces"');
  });
});

describe("the comparison handle", () => {
  const input = tags(slider, "input")[0];
  it("is a labelled slider with a spoken value, starting in the middle", () => {
    expect(input).toContain('type="range"');
    expect(input).toContain('value="50"');
    expect(input).toContain('aria-label="Compare Spaces in ShopOS and Sloosh"');
    expect(input).toContain('aria-valuetext="50% ShopOS, 50% Sloosh"');
  });
  it("lets a finger scroll the page vertically", () => {
    expect(input).toContain("touch-pan-y");
  });
  it("is a captioned figure with both sides labelled", () => {
    expect(slider).toMatch(/^<figure/);
    expect(slider).toContain("<figcaption");
    expect(slider).toContain(">ShopOS<");
    expect(slider).toContain(">Sloosh<");
  });
});
```

Run: `npx vitest run lib/caseStudies/video.test.ts`. Expected: FAIL, components not found. (React 19 may put image preload `<link>` tags before the figure; lazy images do not cause that, so `^<figure` also proves none is eager.)

- [ ] **Step 2: Write `useVideoLoop`**

Same behaviour as `components/home/WorkPreviewVideo.tsx`, for every `<video>` inside `frameRef`. Don't import from `components/home/` (verify check C35).
- Play while at least half the frame is on screen, unless reduced motion is on or the visitor paused it. Pause otherwise, and react to a change in the motion setting.
- `playing` follows the videos' own `play` and `pause` events: true when any of them is running.
- `toggle` pauses all or plays all, even under reduced motion, because the visitor asked. Their pause survives scrolling away and back.
- Never set `currentTime`: the two videos loop at their own full length, unsynced.
- Swallow rejected `play()` promises. Remove the observer and listeners on unmount.

- [ ] **Step 3: Write `LoopVideo`, `VideoToggle`, `DemoVideo`**

- `LoopVideo`: `next/image` still (`fill`, `alt=""`, lazy, a `sizes` for the 704px column), then an absolutely positioned `<video aria-hidden preload="none" loop muted playsInline>` over it.
- `VideoToggle`: copy the round button's classes and Play/Pause icons from `WorkPreviewVideo`, `size-8`, with `aria-label` `Play <label>` or `Pause <label>`.
- `DemoVideo`: frame at the video's own aspect ratio, `rounded-lg ring-1 ring-border overflow-hidden`; `figcaption` in `mt-2 text-xs text-muted-foreground`.

- [ ] **Step 4: Write `CompareSlider`**

- The right video fills the frame. The left sits over it, clipped with `inset(0 calc(100% - var(--at)) 0 0)`; `--at` is the state as a percentage, set on the frame.
- The handle is a native `<input type="range" min={0} max={100} step={0.1}>` laid invisibly over the whole frame, so mouse, touch, Home and End work for free. `onKeyDown` uses `nudge` and prevents default only when it returns a number. Round the numbers in `aria-valuetext`.
- Make the input 40px wider than the frame (20px past each side) with a 40px thumb in both the WebKit and Firefox thumb selectors. The thumb's centre then travels exactly 0 to 100% and stays under the drawn line.
- Draw the line and a round knob (Phosphor `ArrowsHorizontal`) at `left: var(--at)`, `pointer-events-none`. The knob shows the focus ring through `peer-focus-visible`.
- No transition on the wipe: it follows the pointer directly.
- Labels sit top left and top right; `VideoToggle` sits bottom left, above the input.

- [ ] **Step 5: Run the test, the gate, then commit**

Run: `npx vitest run lib/caseStudies`. Expected: PASS.

```bash
git add components/case-study lib/caseStudies/video.test.ts
git commit -m "Add the comparison slider and demo videos"
```

**Checkpoint A.** Update the handoff and stop.

---

### Task 3: The case study pages

**Files:**
- Create: `components/case-study/{StudyBody,StudyPage}.tsx`
- Modify: `app/work/[org]/[project]/page.tsx`, `app/work/[org]/[project]/layout.tsx`, `app/sitemap.ts`
- Test: `lib/caseStudies/page.test.ts`

**Interfaces:**
- Consumes: Task 1's types, `getCaseStudy`, `nextCaseStudy`, `caseStudies`, `splitStrong`; Task 2's `CompareSlider`, `DemoVideo`; `MetaLine`, `Container`, `slugify` from `@/lib/toc`.
- Produces: `StudyBody({ body }: { body: TStudyBlock[] })`, `StudyPage({ study, orgName, productName, next }: { study: TCaseStudy; orgName: string; productName: string; next: TCaseStudy })`, both default exports and server components.

- [ ] **Step 1: Write the failing test**

```ts
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import StudyPage from "@/components/case-study/StudyPage";
import sitemap, { baseUrl } from "@/app/sitemap";
import { caseStudies, getCaseStudy, nextCaseStudy } from "./index";

const render = (slug: string, productName: string) => {
  const study = getCaseStudy("shopos", slug)!;
  return renderToStaticMarkup(createElement(StudyPage, { study, orgName: "ShopOS", productName, next: nextCaseStudy(study) }));
};

describe("a case study page", () => {
  const html = render("shared-workspaces", "ShopOS app");
  it("runs title, meta line, summary, story, next link", () => {
    const order = [
      "<h1", "ShopOS app", "Aug 2026", "Product and system design", "end to end", "Back to ShopOS",
      "Enterprise customers with several brands wanted to pay once.", 'class="prose"', "Next case study",
    ].map((s) => html.indexOf(s));
    expect(order).not.toContain(-1);
    expect(order).toEqual([...order].sort((a, b) => a - b));
    expect(html).toContain('href="/work/shopos/gallery-tiles"');
  });
  it("renders headings with ids and strong terms", () => {
    expect(html).toMatch(/<h2 id="what-made-it-hard"[^>]*>What made it hard<\/h2>/);
    expect(html).toContain("<strong>payer</strong>");
    expect(html).not.toContain("**");
  });
  it("puts each media group in the body as a figure, so .prose spaces it", () => {
    const sloosh = render("sloosh", "Sloosh");
    expect(sloosh).toContain('alt="The ShopOS home: a greeting');
    expect(sloosh.match(/type="range"/g)).toHaveLength(2);
    expect(sloosh).toContain("same models · same workflows · same output quality");
  });
  it("leaves no gap in the meta line when a story has no date", () => {
    expect(render("gallery-tiles", "ShopOS app")).not.toContain("undefined");
  });
});

it("lists every case study in the sitemap", async () => {
  const urls = (await sitemap()).map((r) => r.url);
  for (const s of caseStudies) expect(urls).toContain(`${baseUrl}work/shopos/${s.slug}`);
});
```

Run: `npx vitest run lib/caseStudies/page.test.ts`. Expected: FAIL, `StudyPage` not found.

- [ ] **Step 2: Write `StudyBody`**

A `<div className="prose">` whose direct children are the blocks:
- `heading`: `<h2 id={slugify(text)}>`. `text`: `<p>` through `splitStrong`.
- `shots` and `clips`: one outer `<figure>` holding a grid, one column on phones and two from `sm`, with a captioned `<figure>` in each cell. Shots keep their own aspect ratios and align to the top.
- `compare`: `<CompareSlider>`.
- `diagram`: `<figure>` with the title as its caption above, two bordered panels side by side from `sm` (`rounded-lg border border-border bg-card`), and `shared` as a centred line under both.
- `belief`: `<p className="border-l-2 border-signal pl-3.5">`.

- [ ] **Step 3: Write `StudyPage`**

- `Container width="reading" className="space-y-article"`; the header matches `CaseStudy.tsx`'s (`space-y-after-heading`, h1 `text-lg font-semibold`, lede `text-reading text-muted-foreground`).
- Order: h1, `MetaLine`, lede. Meta items: product, date, kind, notes, then a `Link` "Back to ShopOS" with `ArrowLeft`.
- Footer: `border-t border-border pt-6`, the words "Next case study", the next title and `ArrowRight`, all one link.

- [ ] **Step 4: Wire the route**

- `page.tsx`: look up `getCaseStudy` first and return `<main className="py-page">` with `Breadcrumbs` (Work, ShopOS, the title) and `StudyPage`. Everything below it stays for projects.
- `page.tsx`: export `dynamicParams = false` and `generateStaticParams()` returning every project of every org plus every case study, as `{ org, project }`. Unknown slugs then get a real 404 status; `notFound()` alone can arrive after the root `loading.tsx` has already streamed a 200.
- `layout.tsx`: a case study branch in `generateMetadata`, same shape as the project one. Title `<title> · ShopOS`, description the summary, `ogUrl` with `type: "project"` and `meta` `<kind> · ShopOS`.
- `sitemap.ts`: add the case studies with the `projects` pattern already there.

- [ ] **Step 5: Run the test and the gate.** Expected: PASS. The build output lists the five `/work/shopos/...` pages and all nine Dehidden projects as prerendered.

- [ ] **Step 6: Check statuses on the built site**

Start `npx next start -p 3107` in the background, wait for it to answer, then:

```bash
for p in shopos/sloosh shopos/frontend-tests dehidden/playai-hub shopos/nope; do curl -s -o /dev/null -w "$p %{http_code}\n" localhost:3107/work/$p; done
```

Expected: 200, 200, 200, 404. Stop the server you started.

- [ ] **Step 7: Commit**

```bash
git add components/case-study "app/work/[org]/[project]" app/sitemap.ts lib/caseStudies/page.test.ts
git commit -m "Give each ShopOS case study its own page"
```

---

### Task 4: The org page

**Files:**
- Create: `components/case-study/ProductBlock.tsx`
- Modify: `app/work/[org]/page.tsx`, `lib/diaryData.ts` (delete the `shopos` entry)
- Test: `lib/caseStudies/org.test.ts`

**Interfaces:**
- Consumes: `getOrgStory`, `studiesFor`, `CompareSlider`, `DemoVideo`, `MetaLine`, `MetaLink`, `ProductMark`.
- Produces: `ProductBlock({ product, studies }: { product: TProductStory; studies: TCaseStudy[] })`, default export, server component.

- [ ] **Step 1: Write the failing test**

```ts
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import ProductBlock from "@/components/case-study/ProductBlock";
import { getDiary } from "@/lib/diaryData";
import { getOrgStory, studiesFor } from "./index";

const render = (id: string) => {
  const product = getOrgStory("shopos")!.products.find((p) => p.id === id)!;
  return renderToStaticMarkup(createElement(ProductBlock, { product, studies: studiesFor("shopos", id) }));
};

describe("a product block", () => {
  it("runs name, blurb, demo, cards, lists", () => {
    const html = render("sloosh");
    const order = [
      ">Sloosh</h2>", "Run a ready-made Space", 'type="range"', ">Case studies</h3>",
      'href="/work/shopos/sloosh"', "New users were leaving ShopOS", "Read the case study",
      ">What I did, in short</h3>", ">Frontend and design</h4>", ">Product</h4>",
    ].map((s) => html.indexOf(s));
    expect(order).not.toContain(-1);
    expect(order).toEqual([...order].sort((a, b) => a - b));
  });
  it("shows Spacelab's two videos and no Live link", () => {
    const html = render("spacelab");
    expect(html.match(/<video/g)).toHaveLength(2);
    expect(html).not.toContain(">Live<");
    expect(html).not.toContain(">Product</h4>");
  });
  it("shows the ShopOS app's three cards and no media", () => {
    const html = render("shopos");
    expect(html).not.toContain("<video");
    expect(html.match(/Read the case study/g)).toHaveLength(3);
  });
  it("names where each list link goes", () => {
    const html = render("shopos");
    expect(html).toContain('aria-label="Case study: Shared workspace"');
    expect(html).toContain('aria-label="How it works: Nudges"');
  });
});

it("drops the old feature-list diary for ShopOS only", () => {
  expect(getDiary("shopos")).toBeUndefined();
  expect(getDiary("dehidden")?.featured).toHaveLength(5);
});
```

Run: `npx vitest run lib/caseStudies/org.test.ts`. Expected: FAIL, `ProductBlock` not found.

- [ ] **Step 2: Write `ProductBlock`**

- Header: `ProductMark` 32px and the h2, as in `DiaryEntry`; blurb; `MetaLine` with the date and a "Live" `MetaLink` when there is a link.
- Demo: one `CompareSlider`, or the two clips side by side from `sm`.
- h3s use `article-heading` (the trailing rule stands in for the mockup's line); h4s are `text-sm text-muted-foreground`.
- Card: `rounded-lg border border-border bg-card p-3.5 hover:border-border-strong`, as the blog's neighbour links. Inside: meta (kind, date, notes), an h4 whose `Link` stretches over the card (`after:absolute after:inset-0`), the summary, and an `aria-hidden` "Read the case study" with `ArrowRight`. A screen reader then hears the title, not the paragraph.
- Lists: `list-disc`, `<strong>{term}.</strong> {text}`, then the link with `ArrowRight` and `aria-label` `<label>: <term>`.

- [ ] **Step 3: Use it on the org page**

With an org story, the header paragraph is `story.intro`, and an `<ol className="space-y-article">` of `<li id={product.id} className="scroll-mt-20">` blocks replaces the diary. Highlights stay hidden for an org with a story. Name, meta line and every other org's page stay as they are. Delete the `shopos` object from `diaries`.

- [ ] **Step 4: Run the gate, then commit**

`lib/orgIntro.test.ts` must still pass unchanged.

```bash
git add components/case-study "app/work/[org]/page.tsx" lib/diaryData.ts lib/caseStudies/org.test.ts
git commit -m "Rebuild the ShopOS page around its case studies"
```

**Checkpoint B.** Update the handoff and ask Shashwat to look at `/work/shopos` and all five pages, in both themes and on a phone, before Session C.

---

### Task 5: Markdown for agents

**Files:**
- Create: `lib/caseStudies/markdown.ts`, `app/work/[org]/[project]/markdown/route.ts`
- Modify: `app/work/[org]/markdown/route.ts`, `proxy.ts`
- Test: `lib/caseStudies/markdown.test.ts`

**Interfaces:**
- Consumes: Task 1's data, `frontmatter` and `markdownResponse` from `@/lib/markdownResponse`, `baseUrl`, `formatPeriod`.
- Produces: `studyMarkdown(study: TCaseStudy, orgName: string): string`, `orgStoryMarkdown(org: TOrganization, story: TOrgStory): string`.

- [ ] **Step 1: Write the failing test**

```ts
import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { proxy } from "@/proxy";
import { getOrganization } from "@/lib/workData";
import { getCaseStudy, getOrgStory } from "./index";
import { orgStoryMarkdown, studyMarkdown } from "./markdown";

describe("studyMarkdown", () => {
  const md = studyMarkdown(getCaseStudy("shopos", "sloosh")!, "ShopOS");
  it("has frontmatter, summary, headings, media and the next story", () => {
    expect(md).toMatch(/^---\ntitle: "Why we pulled Sloosh out of ShopOS"\n/);
    expect(md).toContain("\nNew users were leaving ShopOS right after landing");
    expect(md).toContain("\n## What we saw\n");
    expect(md).toContain("![The ShopOS home: a greeting");
    expect(md).toContain("](https://www.shashwa7.in/work/shopos/home-shopos.jpg)");
    expect(md).toContain("- [Spaces in Sloosh](https://res.cloudinary.com/nw0ikgyw/video/upload/v1797500528/sloosh_spaces.mp4)");
    expect(md).toContain("- **Recreate:** See something you like");
    expect(md).toContain("\n> How I think about it: give people");
    expect(md).toContain("[Why we built Spacelab](https://www.shashwa7.in/work/shopos/spacelab)");
  });
});

describe("orgStoryMarkdown", () => {
  const md = orgStoryMarkdown(getOrganization("shopos")!, getOrgStory("shopos")!);
  it("has the role, the products, and each story with its link", () => {
    expect(md).toMatch(/^# ShopOS\n/);
    expect(md).toContain("**Role:** Frontend Engineer");
    expect(md).toContain("\n## Spacelab\n");
    expect(md).toContain("https://www.shashwa7.in/work/shopos/frontend-tests");
    expect(md).toContain("- **Nudges.** ");
    expect(md).toContain("(https://www.shashwa7.in/blogs/building-a-nudge-service)");
  });
});

describe("the proxy", () => {
  const rewrite = (path: string, accept = "text/markdown") =>
    proxy(new NextRequest(`https://x.test${path}`, { headers: { accept } })).headers.get("x-middleware-rewrite");
  it("serves a case study as markdown when asked", () => {
    expect(rewrite("/work/shopos/sloosh")).toBe("https://x.test/work/shopos/sloosh/markdown");
    expect(rewrite("/work/shopos")).toBe("https://x.test/work/shopos/markdown");
  });
  it("leaves pages with no markdown version alone", () => {
    for (const p of ["/work/dehidden/playai-hub", "/work/shopos/markdown", "/work/shopos/nope"]) expect(rewrite(p), p).toBeNull();
  });
  it("leaves browsers alone", () => {
    expect(rewrite("/work/shopos/sloosh", "text/html")).toBeNull();
  });
});
```

Run: `npx vitest run lib/caseStudies/markdown.test.ts`. Expected: FAIL, `./markdown` not found.

- [ ] **Step 2: Write `markdown.ts`**

Frontmatter keys in order: `title`, `url`, `product`, `date`, `kind`. Every site link is absolute, through `baseUrl` (it ends in a slash). Compare and clip videos are list links named `<title> in <side>` and `<label>`, followed by the caption. A diagram is its title in bold, the sides as `- **label:** text`, then `shared`. `org.description` and `org.highlights` are left out of the org version because the intro and products replace them.

- [ ] **Step 3: Write the routes and the proxy branch**

- The new route follows `app/blogs/[slug]/markdown/route.ts`: `force-static`, `generateStaticParams` from the case studies, 404 for anything else.
- The org route returns `orgStoryMarkdown` when the org has a story, and its current output otherwise.
- `proxy.ts`: match `/work/<org>/<slug>` and rewrite only when `CASE_STUDY_SLUGS[org]?.includes(slug)`. Import `slugs.ts` alone, so the stories stay out of the proxy bundle. The matcher already covers `/work/:path*`; update the comments that count the route families.

- [ ] **Step 4: Run the gate, then check the built site** (same server steps as Task 3)

```bash
for p in shopos shopos/sloosh dehidden/playai-hub; do curl -s -o /dev/null -H 'Accept: text/markdown' -w "$p %{http_code} %{content_type}\n" localhost:3107/work/$p; done
```

Expected: 200 `text/markdown` for the first two, 200 `text/html` for the third.

- [ ] **Step 5: Commit**

```bash
git add lib/caseStudies "app/work/[org]" proxy.ts
git commit -m "Serve the ShopOS case studies as markdown"
```

---

### Task 6: Keep the rest of the site in step

**Files:**
- Modify: `lib/workData.ts`, `data/agent-memory.md`, `data/cv.md`, `public/shashwat-tripathi-cv.pdf` (generated), `public/.well-known/llms.txt`, `CLAUDE.md`, `docs/shopos-case-studies-handoff.md`
- Test: `lib/caseStudies/sync.test.ts`

- [ ] **Step 1: Write the failing test**

```ts
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { getOrganization } from "@/lib/workData";
import { caseStudies } from "./index";

const read = (f: string) => readFileSync(f, "utf8").replace(/\s+/g, " ");
const org = getOrganization("shopos")!;
const memory = read("data/agent-memory.md");
const cv = read("data/cv.md");
const llms = read("public/.well-known/llms.txt");

describe("ShopOS reads the same everywhere", () => {
  it("claims the frontend and product work, not whole products", () => {
    expect(org.role).toBe("Frontend Engineer");
    expect(org.description).toBe(
      "Frontend engineer at ShopOS, where he built the UI for Sloosh, Spacelab and the ShopOS app, wired it to the backend, and took on the product work behind it."
    );
    expect(memory).not.toContain("built ShopOS's AI products end to end");
    expect(llms).not.toContain("built its AI products end to end");
    expect(cv).not.toContain("built the brand workspace end to end");
    expect(cv).not.toContain("three AI products, built end to end");
  });
  it("keeps the claims that are true", () => {
    expect(cv).toContain("designed and built in-app nudges end to end");
    for (const text of [cv, memory]) expect(text).toMatch(/Celio, Bear House and Holy Drip/);
  });
  it("keeps the brands out of the highlights", () => {
    expect(org.highlights).toHaveLength(3);
    expect(org.highlights.join(" ")).not.toMatch(/Celio|Bear House|Holy Drip|\u2014/);
  });
  it("tells Truffy about every case study, with credit", () => {
    for (const s of caseStudies) expect(memory, s.slug).toContain(`/work/shopos/${s.slug}`);
    for (const fact of ["payer", "Trigger.dev", "Playwright", "team call"]) expect(memory, fact).toContain(fact);
  });
  it("points agents at the case study route", () => {
    expect(llms).toContain("/work/shopos/<slug>");
  });
});
```

Run: `npx vitest run lib/caseStudies/sync.test.ts`. Expected: FAIL.

- [ ] **Step 2: Update `lib/workData.ts`**

Copy `description` and the three `highlights` from the spec's "Keeping the rest of the site in step". Point the comment above `highlights` at `lib/caseStudies/`. `summary`, `lib/marginNotes.ts` and `lib/clients.ts` do not contradict the new story and stay.

- [ ] **Step 3: Update `data/agent-memory.md`**

Replace the paragraph that starts "AI-native commerce platform." with:

```markdown
AI-native commerce platform. Shashwat was the frontend engineer: he built the UI
for **Sloosh**, **Spacelab** and the **ShopOS app**, wired it to the backend, and
took on the product work behind it. He worked alongside the team's designer; do
not credit him as the designer.
```

After the two link bullets, add:

```markdown
### ShopOS case studies (the full stories are on the site)

- **Why we pulled Sloosh out of ShopOS** (`/work/shopos/sloosh`): a team call. The onboarding funnel showed most new users left right after landing on a home that was mostly a chat box. The creative tools moved into their own app, which opens on real outputs to recreate, with the full tools a click away. Shashwat worked with the designer on the new home, Spaces and Creative Studio, built them, and moved them onto packages shared with ShopOS.
- **Why we built Spacelab** (`/work/shopos/spacelab`): a team call he was part of. Every Space was a form built by hand in the admin, and small slips broke them. A node canvas replaced the forms: it checks a Space with the backend's own rules before publishing, writes the form out as JSON, and runs go to Trigger.dev. He helped build the canvas UI; the first version took a weekend and was live the next day.
- **One subscription for many brands** (`/work/shopos/shared-workspaces`): his, end to end. One workspace is the payer and the customer's other brands share its plan, through one extra field on the login token, checked once at the top. The bigger option, projects inside a workspace, was not built.
- **Gallery loading tiles** (`/work/shopos/gallery-tiles`): his, end to end. Every image and video is measured before it is saved and old assets were backfilled, so loading tiles are the right shape and the grid stopped jumping.
- **Frontend tests** (`/work/shopos/frontend-tests`): his, end to end. Playwright tests for Spaces, the canvas and chat, run by GitHub Actions on every merge into dev, for ShopOS and Enterprise. Written over a weekend.
```

The product table stays, including the 8 accounts and the brand names, with one change: end the Sloosh row with "Notifications and free credits are per app, so Sloosh users get Sloosh emails and their own signup credits."

- [ ] **Step 4: Update `data/cv.md` and the PDF**

- Opening paragraph: "Owned the frontend for three AI products, built end to end: **Sloosh**, ..." becomes "Owned the frontend for three AI products and took on the product work behind them: **Sloosh**, **Spacelab** and the **ShopOS app**."
- ShopOS app bullet: "built the brand workspace end to end, centred on" becomes "built the frontend of the brand workspace and worked on the product behind it, centred on".

Run: `npm run cv:pdf`. Expected: it writes the PDF and reports one page. If it reports two, shorten these two lines rather than touching other entries.

- [ ] **Step 5: Update `llms.txt`**

- The sentence "I built its AI products end to end: Sloosh for creators, ..." becomes "I built the UI for Sloosh, Spacelab and the ShopOS app, wired it to the backend, and took on the product work behind it."
- Content negotiation list: add "ShopOS case studies: `/work/shopos/<slug>` (e.g. https://www.shashwa7.in/work/shopos/sloosh)".
- What you'll find: add "`/work/shopos/<slug>`: five case studies on the decisions behind Sloosh, Spacelab and the ShopOS app."

- [ ] **Step 6: Update `CLAUDE.md`**

- Source-of-truth table: add `lib/caseStudies/` ("The ShopOS page and its five case studies: copy, media, lists", updated when a story changes). The `lib/diaryData.ts` row now covers every org except ShopOS.
- Agent-memory triggers: add "Case study added or changed" with the "ShopOS case studies" section.
- Entry points: the org page renders `ProductBlock`s when the org has a story and the diary otherwise; `/work/[org]/[project]` serves case studies first (`StudyPage`, body inside `.prose`), then projects. A new case study needs its slug in `lib/caseStudies/slugs.ts` for the proxy.
- Slider rule: both videos loop at full length, unsynced, with `preload="none"` over a committed still.

- [ ] **Step 7: Run the full gate.** Expected: all four commands exit 0.

- [ ] **Step 8: Review the whole branch**

Use superpowers:requesting-code-review on `origin/master...HEAD` against the spec. Fix small findings, record larger ones in the handoff.

- [ ] **Step 9: Commit and hand over**

Update the handoff with the results and what Shashwat still has to check by eye.

```bash
git add lib data public/shashwat-tripathi-cv.pdf public/.well-known/llms.txt CLAUDE.md docs/shopos-case-studies-handoff.md
git commit -m "Tell the same ShopOS story in Truffy, the CV and the agent files"
```

Then use superpowers:finishing-a-development-branch. Ask before pushing or opening a PR.
