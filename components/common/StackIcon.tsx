"use client";

import React from "react";
import { stackLabel, type StackName } from "./stackLabels";
import { cn } from "@/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  siReact,
  siTypescript,
  siNextdotjs,
  siTailwindcss,
  siFramer,
  siGreensock,
  siReactquery,
  siNodedotjs,
  siGraphql,
  siExpress,
  siPostgresql,
  siMongodb,
  siFirebase,
  siSolana,
  siWeb3dotjs,
  siStyledcomponents,
  siChakraui,
  siSass,
  siElectron,
  siGooglegemini,
  siJavascript,
  siHtml5,
  siBun,
  siVercel,
  siCloudflare,
  siSupabase,
  siGit,
  siGithub,
  siPostman,
  siFigma,
  siSpotify,
  siYoutube,
  siPython,
  siSqlite,
  siDocker,
  siApollographql,
  siSocketdotio,
  siOpensea,
  siShadcnui,
  siWebrtc,
  siCss,
  siAnthropic,
  siPlaystation,
  siWagmi,
  siNotion,
  siPosthog,
  siSentry,
  siGoogleanalytics,
  siVitest,
  siJest,
  siTestinglibrary,
  siRedis,
} from "simple-icons";


type SI = { path: string; title: string };

const iconMap: Partial<Record<StackName, SI>> = {
  react: siReact,
  typescript: siTypescript,
  next: siNextdotjs,
  tailwind: siTailwindcss,
  motion: siFramer,
  gsap: siGreensock,
  reactQuery: siReactquery,
  node: siNodedotjs,
  graphql: siGraphql,
  express: siExpress,
  postgres: siPostgresql,
  postgress: siPostgresql,
  mongodb: siMongodb,
  firebase: siFirebase,
  solana: siSolana,
  web3js: siWeb3dotjs,
  styledComponents: siStyledcomponents,
  chakraui: siChakraui,
  sass: siSass,
  electron: siElectron,
  googleGemini: siGooglegemini,
  javascript: siJavascript,
  html: siHtml5,
  bun: siBun,
  vercel: siVercel,
  cloudflare: siCloudflare,
  supabase: siSupabase,
  git: siGit,
  github: siGithub,
  postman: siPostman,
  figma: siFigma,
  spotify: siSpotify,
  youtube: siYoutube,
  python: siPython,
  sqlite: siSqlite,
  docker: siDocker,
  apollo: siApollographql,
  websocket: siSocketdotio,
  opensea: siOpensea,
  shadcn: siShadcnui,
  webrtc: siWebrtc,
  css: siCss,
  claude: siAnthropic,
  playstation: siPlaystation,
  wagmi: siWagmi,
  notion: siNotion,
  posthog: siPosthog,
  sentry: siSentry,
  googleAnalytics: siGoogleanalytics,
  vitest: siVitest,
  jest: siJest,
  testingLibrary: siTestinglibrary,
  redis: siRedis,
  // canva, openai, aws, zustand, vscode, restAPI, coffee, playwright,
  // vercelAnalytics → text fallback (no simple-icons entry)
};


type StackProps = {
  name: StackName;
  size?: number;
  showLabel?: boolean;
  showTooltip?: boolean;
  /** Tints the pill by kind of tool. Omitted, the pill stays neutral. */
  tone?: "backend" | "testing";
  className?: string;
};

/* Override the neutral pill's border, fill and text, hover included. The
   icon follows via `text-current` below, so a tinted pill reads as one colour. */
const toneClass = {
  backend:
    "border-backend/25 bg-backend/10 text-backend hover:border-backend/50 hover:bg-backend/15 hover:text-backend",
  testing:
    "border-testing/25 bg-testing/10 text-testing hover:border-testing/50 hover:bg-testing/15 hover:text-testing",
} as const;

export default function StackIcon({
  name,
  size = 14,
  showLabel = true,
  showTooltip = false,
  tone,
  className = "",
}: StackProps) {
  const label = stackLabel(name);
  if (!label) return null;

  const si = iconMap[name];
  const glyph = si ? (
    <svg
      role="img"
      aria-label={label}
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="currentColor"
      className="shrink-0"
    >
      <path d={si.path} />
    </svg>
  ) : null;

  if (!showLabel) {
    const node = (
      <span
        className={cn(
          "inline-flex items-center text-muted-foreground transition-colors hover:text-foreground",
          className
        )}
      >
        {glyph || (
          <span className="font-label text-2xs uppercase tracking-label">
            {label}
          </span>
        )}
      </span>
    );
    if (showTooltip) {
      return (
        <Tooltip delayDuration={0}>
          <TooltipTrigger asChild>{node}</TooltipTrigger>
          <TooltipContent>{label}</TooltipContent>
        </Tooltip>
      );
    }
    return node;
  }

  return (
    <span
      data-tone={tone}
      className={cn(
        /* `bg-card`, not `bg-secondary`. In dark mode secondary is
           hsl(30 6% 15%) and the border is hsl(30 6% 16%): one percent apart,
           so the pill had no visible edge and read as a soft grey blob. Card is
           hsl(30 7% 8.5%), darker than the border on a dark page and lighter
           than it on a light one, so the outline does its job in both themes.

           One size everywhere: a fixed 28px (`h-7`), 10px each side, 6px
           between mark and label. Callers do not resize it. With the tactile
           shadow the 34px pill read as a row of buttons; at 28px it reads as
           a tag again, and the rows around it space pills 8px apart (`gap-2`)
           so each shadow has room. The height is fixed rather than padded so
           a pill with a mark and one without stand exactly level.

           `rounded-sm` (8px) is set here and nowhere else.

           `chip-tactile` paints it with the CTA buttons' surface recipe
           (app/globals.css), so the pills and buttons read as a set. That
           rule is unlayered and so outranks the bg/border classes here: on
           screen the fill is the card surface, and a tone's tint comes
           through `data-tone`, not through `toneClass`'s bg and border. */
        "chip-tactile group inline-flex h-7 items-center gap-1.5 rounded-sm border border-border bg-card px-2.5 text-xs text-muted-foreground transition-colors duration-base ease-out hover:border-border-strong hover:bg-elevated hover:text-foreground",
        tone && toneClass[tone],
        className
      )}
    >
      {/* Only when there is something to draw.

          Rendering the wrapper unconditionally left an empty span on the left
          of every icon-less pill, and the parent's `gap-2` still applied to it,
          so the label sat 8px right of where the padding put it and the text
          read as off-centre in its own chip. Nine of the fifty-eight entries
          have no mark in `iconMap` (AWS, OpenAI, Playwright, Zustand, REST API,
          VS Code, Vercel Analytics, Canva, Coffee), and several are
          unfixable rather than unfinished: simple-icons has no Amazon mark at
          all, having pulled it over trademark policy. So this is the normal
          case for a real slice of the set, not a fallback. */}
      {glyph && (
        <span
          className={cn(
            "text-subtle transition-colors group-hover:text-foreground",
            tone && "text-current group-hover:text-current"
          )}
        >
          {glyph}
        </span>
      )}
      <span>{label}</span>
    </span>
  );
}

export type { StackName };
