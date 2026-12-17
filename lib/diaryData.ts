import { StackName } from "@/components/common/StackIcon";

/**
 * A snapshot or screen recording attached to a diary entry. Leave `src` unset
 * to reserve the slot: the capture is planned but not made yet. Empty slots
 * render as a labelled placeholder in development and are skipped in
 * production, so the live page never shows a "coming soon" box.
 */
export type TDiaryMedia = {
  kind: "image" | "video";
  /** Path under /public, e.g. "/work/shopos/spacelab-run.mp4". */
  src?: string;
  /** Doubles as the caption and, for images, the alt text. */
  alt: string;
  /** Still frame shown before a video loads. */
  poster?: string;
};

export type TDiaryEntry = {
  id: string;
  title: string;
  summary: string;
  date: string;
  /** Product mark shown beside the title. */
  logo?: string;
  /** The live product, shown as "Live ↗" in the meta line. */
  link?: string;
  context?: string;
  contributions: string[];
  /** The result, as a short headline (90 characters at most). */
  impact?: string;
  /** The sentence under the Impact headline. */
  impactDetail?: string;
  stack?: StackName[];
  media?: TDiaryMedia[];
};

export type TOrgDiary = {
  org: string;
  overview?: string;
  featured: TDiaryEntry[];
  other?: { title: string; summary: string; date?: string }[];
};

/**
 * The written log on an org's page, for an org with nothing else to open.
 * ShopOS shows its case studies (`lib/caseStudies/`) and Dehidden its projects
 * (`lib/workData.ts`), so neither repeats itself here.
 */
export const diaries: TOrgDiary[] = [
  {
    org: "copestudio",
    overview: "A three-month frontend internship at Cope.Studio.",
    featured: [
      {
        id: "internship",
        title: "Frontend internship",
        summary: "Client-facing frontend work, learning React on production code.",
        date: "Jan 2022 to Mar 2022",
        contributions: [
          "Client features: frontend features and bug fixes for client-facing work.",
          "React: learning and applying React and modern web tooling.",
          "Component architecture: working with senior developers on how components are structured.",
          "Responsive UI: UI updates and responsive layout improvements.",
        ],
        stack: ["react", "styledComponents", "chakraui", "sass"],
      },
    ],
  },
];

export function getDiary(slug: string): TOrgDiary | undefined {
  return diaries.find((d) => d.org === slug);
}
