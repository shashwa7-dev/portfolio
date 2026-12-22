import { projectHref, type TSideProject } from "@/lib/projectsData";
import type { TProject } from "@/lib/workData";

/** The six card colours, `--card-*` in app/globals.css. */
export const CARD_TONES = ["haldi", "neel", "phiroza", "jamun", "mehndi", "geru"] as const;
export type CardTone = (typeof CARD_TONES)[number];

export type ProjectCardData = {
  href: string;
  title: string;
  thumbnail: string;
  tone: CardTone;
  /** Partner marks at the picture's bottom right. Work cards only. */
  marks?: readonly string[];
};

const PLAY_AI = "/clients/client_playai.jpg";
const POLYGON = "/home/logos/polygon.webp";
const DEHIDDEN = "/images/dehidden_logo.jpeg";
const WORK_MARKS: Partial<Record<string, string[]>> = {
  "coinbase-polygon-nft": ["/home/logos/coinbase.webp", POLYGON],
  "polygon-copilot": [POLYGON],
  "playai-hub": [PLAY_AI],
  madrims: [PLAY_AI],
  "playai-network": [PLAY_AI],
  "node-explorer": [PLAY_AI],
  "agent-experience": [PLAY_AI],
  "nft-wrapped": [DEHIDDEN],
  "dehidden-quest": [DEHIDDEN],
};

export function sideProjectToCard(p: TSideProject): ProjectCardData {
  return {
    href: projectHref(p),
    title: p.title,
    thumbnail: p.thumbnail,
    tone: p.tone,
  };
}

export function workProjectToCard(orgSlug: string, p: TProject): ProjectCardData {
  return {
    href: `/work/${orgSlug}/${p.slug}`,
    title: p.shortTitle || p.title,
    thumbnail: p.thumbnail,
    tone: p.tone,
    marks: WORK_MARKS[p.slug],
  };
}
